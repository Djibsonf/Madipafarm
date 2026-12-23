package com.namoragroup.service;

import com.namoragroup.dto.request.InscriptionRequest;
import com.namoragroup.dto.response.ConfirmationResponse;
import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Client;
import com.namoragroup.model.Formation;
import com.namoragroup.model.Inscription;
import com.namoragroup.model.enums.*;
import com.namoragroup.repository.InscriptionRepository;
import com.namoragroup.util.ReferenceGenerator;
import com.namoragroup.util.WhatsappUtil;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class InscriptionService {

    private final InscriptionRepository repository;
    private final FormationService formations;
    private final ClientService clients;
    private final AuditService audit;
    private final NotificationService notifications;
    private final MailService mail;

    public InscriptionService(InscriptionRepository repository, FormationService formations,
                              ClientService clients, AuditService audit, NotificationService notifications,
                              MailService mail) {
        this.repository = repository;
        this.formations = formations;
        this.clients = clients;
        this.audit = audit;
        this.notifications = notifications;
        this.mail = mail;
    }

    public List<Inscription> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public List<Inscription> findByFormation(Long formationId) {
        return repository.findByFormationIdOrderByCreatedAtDesc(formationId);
    }

    public List<Inscription> findByClient(Long clientId) {
        return repository.findByClientIdOrderByCreatedAtDesc(clientId);
    }

    public Inscription findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inscription introuvable."));
    }

    @Transactional
    public ConfirmationResponse creer(InscriptionRequest req, boolean manuelle) {
        Formation formation = formations.findById(req.formationId());
        String tel = WhatsappUtil.normaliser(req.telephone());
        if (tel.isEmpty()) throw new BusinessException("Le numéro de téléphone est obligatoire.");

        ModeInscription mode = manuelle ? ModeInscription.MANUELLE
                : req.mode() == null ? ModeInscription.SITE_WEB : req.mode();

        // Règles 1, 2, 4 : formation publiée, capacité et unicité
        if (mode == ModeInscription.SITE_WEB && formation.getStatut() != StatutFormation.PUBLIE) {
            throw new BusinessException("Cette formation n'est pas ouverte aux inscriptions.", HttpStatus.CONFLICT);
        }
        if (mode == ModeInscription.SITE_WEB && formation.getDateLimiteInscription() != null
                && formation.getDateLimiteInscription().isBefore(LocalDate.now())) {
            throw new BusinessException("La date limite d'inscription est dépassée.", HttpStatus.CONFLICT);
        }
        if (repository.existsByFormationIdAndTelephone(formation.getId(), tel)) {
            throw new BusinessException("Cette personne est déjà inscrite à cette formation.", HttpStatus.CONFLICT);
        }
        long occupees = formations.placesOccupees(formation.getId());
        if (occupees >= formation.getPlacesMax()) {
            throw new BusinessException("Le nombre de places est atteint pour cette formation.", HttpStatus.CONFLICT);
        }

        Client client = req.clientId() != null ? clients.findById(req.clientId())
                : clients.obtenirOuCreer(req.nom(), tel, req.email(), req.localite(),
                        manuelle ? OrigineClient.MANUEL : OrigineClient.SITE_WEB);

        Inscription i = new Inscription();
        i.setReference(ReferenceGenerator.generate("INS", repository::existsByReference));
        i.setFormation(formation);
        i.setClient(client);
        appliquer(i, req, tel);
        i.setMode(mode);
        i.setStatut(StatutInscription.EN_ATTENTE);
        Inscription saved = repository.save(i);

        String action = manuelle ? "AJOUT_MANUEL" : "CREATION";
        audit.record(action, "Inscription", saved.getId(), saved.getReference());
        notifications.notifier(manuelle ? TypeNotification.INSCRIPTION_MANUELLE : TypeNotification.NOUVELLE_INSCRIPTION,
                "Inscription " + saved.getReference(), saved.getNom() + " · " + formation.getTitre(),
                "Inscription", saved.getId());
        if (saved.getEmail() != null && !saved.getEmail().isBlank()) {
            mail.confirmationInscription(saved.getEmail(), saved.getNom(), saved.getReference(), formation.getTitre());
        }

        String lien = WhatsappUtil.lien(saved.getTelephone(),
                "Bonjour " + saved.getNom() + ", votre inscription " + saved.getReference()
                        + " à la formation « " + formation.getTitre() + " » est enregistrée.");
        return new ConfirmationResponse(saved.getId(), saved.getReference(), saved.getStatut().name(),
                "Inscription enregistrée. Elle sera confirmée par l'équipe.", lien);
    }

    @Transactional
    public Inscription modifier(Long id, InscriptionRequest req) {
        Inscription i = findById(id);
        String tel = WhatsappUtil.normaliser(req.telephone());
        if (repository.existsByFormationIdAndTelephone(i.getFormation().getId(), tel)
                && !i.getTelephone().equals(tel)) {
            throw new BusinessException("Cette personne est déjà inscrite à cette formation.", HttpStatus.CONFLICT);
        }
        appliquer(i, req, tel);
        Inscription saved = repository.save(i);
        audit.record("MODIFICATION", "Inscription", id, saved.getReference());
        return saved;
    }

    @Transactional
    public Inscription changerStatut(Long id, StatutInscription statut) {
        Inscription i = findById(id);
        StatutInscription precedent = i.getStatut();
        i.setStatut(statut);
        Inscription saved = repository.save(i);
        audit.record("CHANGEMENT_STATUT", "Inscription", id, precedent + " -> " + statut);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Inscription i = findById(id);
        if (i.getStatut() != StatutInscription.ANNULEE && i.getStatut() != StatutInscription.REFUSEE) {
            throw new BusinessException("Annulez ou refusez l'inscription avant de la supprimer.", HttpStatus.CONFLICT);
        }
        repository.delete(i);
        audit.record("SUPPRESSION", "Inscription", id, i.getReference());
    }

    private void appliquer(Inscription i, InscriptionRequest req, String tel) {
        i.setNom(req.nom());
        i.setTelephone(tel);
        i.setEmail(req.email());
        i.setLocalite(req.localite());
        i.setInformations(req.informations());
    }
}
