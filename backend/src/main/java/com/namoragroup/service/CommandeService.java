package com.namoragroup.service;

import com.namoragroup.dto.request.CommandeRequest;
import com.namoragroup.dto.request.LigneCommandeRequest;
import com.namoragroup.dto.response.ConfirmationResponse;
import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.*;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.model.enums.OrigineClient;
import com.namoragroup.model.enums.StatutCommande;
import com.namoragroup.model.enums.TypeNotification;
import com.namoragroup.repository.CommandeRepository;
import com.namoragroup.util.LienSuivi;
import com.namoragroup.util.ReferenceGenerator;
import com.namoragroup.util.WhatsappUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommandeService {

    private final CommandeRepository repository;
    private final ProduitService produits;
    private final ClientService clients;
    private final AuditService audit;
    private final NotificationService notifications;
    private final MailService mail;

    public CommandeService(CommandeRepository repository, ProduitService produits,
                           ClientService clients, AuditService audit, NotificationService notifications,
                           MailService mail) {
        this.repository = repository;
        this.produits = produits;
        this.clients = clients;
        this.audit = audit;
        this.notifications = notifications;
        this.mail = mail;
    }

    public List<Commande> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public Commande findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande introuvable."));
    }

    public Commande findByReference(String ref) {
        return repository.findByReference(ref)
                .orElseThrow(() -> new ResourceNotFoundException("Commande introuvable."));
    }

    public List<Commande> findByClient(Long clientId) {
        return repository.findByClientIdOrderByCreatedAtDesc(clientId);
    }

    public List<Commande> filtrer(StatutCommande statut, LocalDateTime debut, LocalDateTime fin) {
        if (statut != null) return repository.findByStatut(statut);
        if (debut != null && fin != null) return repository.findByCreatedAtBetweenOrderByCreatedAtDesc(debut, fin);
        return findAll();
    }

    @Transactional
    public ConfirmationResponse creer(CommandeRequest req, boolean manuelle) {
        Commande c = new Commande();
        c.setReference(ReferenceGenerator.generate("MF", repository::existsByReference));
        c.setJetonSuivi(ReferenceGenerator.jeton());
        c.setNomClient(req.nom().trim());
        c.setPrenomClient(req.prenom() == null ? "" : req.prenom().trim());
        c.setTelephoneClient(WhatsappUtil.normaliser(req.telephone()));
        c.setEmailClient(req.email());
        c.setLocalite(req.localite());
        c.setCommentaire(req.commentaire());
        c.setManuelle(manuelle);
        c.setStatut(manuelle ? StatutCommande.CONFIRMEE : StatutCommande.NOUVELLE);

        BigDecimal total = BigDecimal.ZERO;
        for (LigneCommandeRequest l : req.lignes()) {
            CommandeLigne ligne = construireLigne(c, l, manuelle);
            c.getLignes().add(ligne);
            total = total.add(ligne.getSousTotal());
        }
        c.setTotalEstime(total);

        Client client = clients.obtenirOuCreer(c.getNomClient(), c.getPrenomClient(), c.getTelephoneClient(),
                req.email(), req.localite(), manuelle ? OrigineClient.MANUEL : OrigineClient.SITE_WEB);
        c.setClient(client);
        Commande saved = repository.save(c);

        String action = manuelle ? "AJOUT_MANUEL" : "CREATION";
        audit.record(action, "Commande", saved.getId(), saved.getReference());
        notifications.notifier(TypeNotification.NOUVELLE_COMMANDE, "Nouvelle commande " + saved.getReference(),
                saved.getNomComplet() + " · " + saved.getTelephoneClient(), "Commande", saved.getId());
        if (saved.getEmailClient() != null && !saved.getEmailClient().isBlank()) {
            mail.confirmationCommande(saved.getEmailClient(), saved.getNomComplet(),
                    saved.getReference(), saved.getTotalEstime().toPlainString(), saved.getJetonSuivi());
        }

        String lien = WhatsappUtil.lien(saved.getTelephoneClient(), WhatsappUtil.messageCommande(saved));
        return new ConfirmationResponse(saved.getId(), saved.getReference(), saved.getStatut().name(),
                "Commande enregistrée. L'équipe vous contactera pour confirmer les modalités.", lien,
                LienSuivi.commande(saved.getReference(), saved.getJetonSuivi()));
    }

    @Transactional
    public Commande changerStatut(Long id, StatutCommande statut) {
        Commande c = findById(id);
        StatutCommande precedent = c.getStatut();
        c.setStatut(statut);
        Commande saved = repository.save(c);
        audit.record("CHANGEMENT_STATUT", "Commande", id, precedent + " -> " + statut);
        if (precedent != statut && (statut == StatutCommande.CONFIRMEE
                || statut == StatutCommande.ANNULEE || statut == StatutCommande.LIVREE_RETIREE)) {
            notifications.notifier(statut == StatutCommande.ANNULEE
                            ? TypeNotification.ANNULATION_COMMANDE : TypeNotification.NOUVELLE_COMMANDE,
                    "Commande " + statut.name().toLowerCase() + " " + saved.getReference(),
                    saved.getNomComplet(), "Commande", id);
            if (saved.getEmailClient() != null && !saved.getEmailClient().isBlank()) {
                mail.evolutionCommande(saved.getEmailClient(), saved.getNomComplet(),
                        saved.getReference(), statut, saved.getJetonSuivi());
            }
        }
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Commande c = findById(id);
        if (c.getStatut() != StatutCommande.ANNULEE) {
            throw new BusinessException("Seule une commande annulée peut être supprimée.",
                    org.springframework.http.HttpStatus.CONFLICT);
        }
        repository.delete(c);
        audit.record("SUPPRESSION", "Commande", id, c.getReference());
    }

    private CommandeLigne construireLigne(Commande c, LigneCommandeRequest l, boolean manuelle) {
        if (l.quantite() < 1) throw new BusinessException("La quantité doit être au moins 1.");
        CommandeLigne ligne = new CommandeLigne();
        ligne.setCommande(c);
        ligne.setQuantite(l.quantite());

        if (l.produitId() != null) {
            Produit p = produits.findById(l.produitId());
            if (p.getStatut() != EtatPublication.PUBLIE || !p.isDisponible()) {
                throw new BusinessException("Le produit « " + p.getNom() + " » n'est pas disponible à la commande.");
            }
            ligne.setProduit(p);
            ligne.setNomProduitSnapshot(p.getNom());
            ligne.setCategorieSnapshot(p.getCategorie());
            BigDecimal prix = p.getPrix() == null ? BigDecimal.ZERO : p.getPrix();
            ligne.setPrixUnitaireSnapshot(prix);
            ligne.setSousTotal(prix.multiply(BigDecimal.valueOf(l.quantite())));
        } else {
            if (!manuelle || l.produitNom() == null || l.produitNom().isBlank()) {
                throw new BusinessException("Produit invalide : sélectionnez un produit du catalogue.");
            }
            BigDecimal prix = l.prixUnitaire() == null ? BigDecimal.ZERO : l.prixUnitaire();
            ligne.setNomProduitSnapshot(l.produitNom());
            ligne.setCategorieSnapshot(l.categorie());
            ligne.setPrixUnitaireSnapshot(prix);
            ligne.setSousTotal(prix.multiply(BigDecimal.valueOf(l.quantite())));
        }
        return ligne;
    }
}
