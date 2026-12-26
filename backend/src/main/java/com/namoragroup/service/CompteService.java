package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.model.Client;
import com.namoragroup.model.Commande;
import com.namoragroup.model.Inscription;
import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.StatutCommande;
import com.namoragroup.model.enums.StatutInscription;
import com.namoragroup.repository.ClientRepository;
import com.namoragroup.repository.CommandeRepository;
import com.namoragroup.repository.InscriptionRepository;
import com.namoragroup.repository.UtilisateurRepository;
import com.namoragroup.security.CookieService;
import com.namoragroup.security.JwtService;
import com.namoragroup.util.WhatsappUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Données du compte client connecté : commandes, réservations et statistiques. */
@Service
public class CompteService {

    private final ClientRepository clients;
    private final CommandeRepository commandes;
    private final InscriptionRepository inscriptions;
    private final UtilisateurRepository utilisateurs;
    private final CookieService cookies;
    private final JwtService jwt;

    public CompteService(ClientRepository clients, CommandeRepository commandes,
                         InscriptionRepository inscriptions, UtilisateurRepository utilisateurs,
                         CookieService cookies, JwtService jwt) {
        this.clients = clients;
        this.commandes = commandes;
        this.inscriptions = inscriptions;
        this.utilisateurs = utilisateurs;
        this.cookies = cookies;
        this.jwt = jwt;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> tableauDeBord(HttpServletRequest request) {
        Utilisateur u = utilisateurConnecte(request);
        Client client = trouverClient(u);

        List<Commande> mesCommandes = client == null ? List.of()
                : commandes.findByClientIdOrderByCreatedAtDesc(client.getId());
        List<Inscription> mesInscriptions = client == null ? List.of()
                : inscriptions.findByClientIdOrderByCreatedAtDesc(client.getId());

        BigDecimal montantTotal = mesCommandes.stream()
                .filter(c -> c.getStatut() != StatutCommande.ANNULEE)
                .map(c -> c.getTotalEstime() == null ? BigDecimal.ZERO : c.getTotalEstime())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long commandesEnCours = mesCommandes.stream()
                .filter(c -> c.getStatut() == StatutCommande.NOUVELLE || c.getStatut() == StatutCommande.CONFIRMEE)
                .count();
        long reservationsActives = mesInscriptions.stream()
                .filter(i -> i.getStatut() == StatutInscription.EN_ATTENTE || i.getStatut() == StatutInscription.CONFIRMEE)
                .count();

        Map<String, Object> statistiques = new LinkedHashMap<>();
        statistiques.put("commandes", mesCommandes.size());
        statistiques.put("commandesEnCours", commandesEnCours);
        statistiques.put("reservations", mesInscriptions.size());
        statistiques.put("reservationsActives", reservationsActives);
        statistiques.put("montantTotal", montantTotal);

        Map<String, Object> out = new LinkedHashMap<>();
        out.put("client", client);
        out.put("commandes", mesCommandes);
        out.put("inscriptions", mesInscriptions);
        out.put("statistiques", statistiques);
        out.put("notifications", notifications(mesCommandes, mesInscriptions));
        return out;
    }

    /** Notifications du client, construites à partir de ses commandes et réservations. */
    private List<Map<String, Object>> notifications(List<Commande> commandes, List<Inscription> inscriptions) {
        List<Map<String, Object>> liste = new ArrayList<>();
        for (Commande c : commandes) {
            Map<String, Object> n = new LinkedHashMap<>();
            n.put("id", "commande-" + c.getId());
            n.put("type", "commande");
            n.put("titre", "Commande " + c.getReference() + " · " + libelleCommande(c.getStatut()));
            n.put("message", messageCommande(c.getStatut()));
            n.put("date", c.getUpdatedAt() != null ? c.getUpdatedAt() : c.getCreatedAt());
            n.put("lien", "/compte/commandes");
            liste.add(n);
        }
        for (Inscription i : inscriptions) {
            String formation = i.getFormation() == null ? "" : i.getFormation().getTitre();
            String debut = i.getFormation() == null || i.getFormation().getDateDebut() == null
                    ? "" : " · Début le " + i.getFormation().getDateDebut();
            Map<String, Object> n = new LinkedHashMap<>();
            n.put("id", "inscription-" + i.getId());
            n.put("type", "reservation");
            n.put("titre", "Inscription " + i.getReference() + " · " + libelleInscription(i.getStatut()));
            n.put("message", messageInscription(i.getStatut()) + (formation.isBlank() ? "" : " Formation : " + formation + debut + "."));
            n.put("date", i.getUpdatedAt() != null ? i.getUpdatedAt() : i.getCreatedAt());
            n.put("lien", "/compte/formations");
            liste.add(n);
        }
        liste.sort(Comparator.comparing(
                n -> (LocalDateTime) n.get("date"),
                Comparator.nullsLast(Comparator.reverseOrder())));
        return liste;
    }

    private String libelleCommande(StatutCommande statut) {
        if (statut == null) return "Nouvelle";
        return switch (statut) {
            case NOUVELLE -> "Nouvelle";
            case CONFIRMEE -> "Confirmée";
            case LIVREE_RETIREE -> "Livrée / retirée";
            case ANNULEE -> "Annulée";
        };
    }

    private String messageCommande(StatutCommande statut) {
        if (statut == null) return "Votre commande a été enregistrée.";
        return switch (statut) {
            case NOUVELLE -> "Votre commande a été enregistrée. L'équipe vous contactera pour la confirmer.";
            case CONFIRMEE -> "Votre commande a été confirmée. L'équipe vous contactera pour la livraison ou le retrait.";
            case LIVREE_RETIREE -> "Votre commande a été livrée ou retirée.";
            case ANNULEE -> "Votre commande a été annulée.";
        };
    }

    private String libelleInscription(StatutInscription statut) {
        if (statut == null) return "En attente";
        return switch (statut) {
            case EN_ATTENTE -> "En attente";
            case CONFIRMEE -> "Confirmée";
            case REFUSEE -> "Refusée";
            case TERMINEE -> "Terminée";
            case ANNULEE -> "Annulée";
        };
    }

    private String messageInscription(StatutInscription statut) {
        if (statut == null) return "Votre réservation a été enregistrée.";
        return switch (statut) {
            case EN_ATTENTE -> "Votre réservation est en attente de confirmation.";
            case CONFIRMEE -> "Votre réservation a été confirmée.";
            case REFUSEE -> "Votre demande d’inscription n’a pas été retenue.";
            case TERMINEE -> "Votre formation est terminée.";
            case ANNULEE -> "Votre réservation a été annulée.";
        };
    }

    private Client trouverClient(Utilisateur u) {
        Optional<Client> opt = Optional.empty();
        if (u.getTelephone() != null && !u.getTelephone().isBlank()) {
            opt = clients.findByTelephone(WhatsappUtil.normaliser(u.getTelephone()));
        }
        if (opt.isEmpty() && u.getEmail() != null && !u.getEmail().isBlank()) {
            opt = clients.findFirstByEmailIgnoreCase(u.getEmail());
        }
        return opt.orElse(null);
    }

    private Utilisateur utilisateurConnecte(HttpServletRequest request) {
        String token = cookies.lire(request, CookieService.ACCESS);
        if (token == null) {
            String header = request.getHeader("Authorization");
            if (header != null && header.startsWith("Bearer ")) token = header.substring(7);
        }
        if (token != null) {
            try {
                var claims = jwt.parse(token);
                if ("access".equals(claims.get("type", String.class))) {
                    Optional<Utilisateur> u = utilisateurs.findByEmail(claims.getSubject());
                    if (u.isPresent() && u.get().isActif()) return u.get();
                }
            } catch (Exception ignored) { /* session invalide */ }
        }
        throw new BusinessException("Vous devez être connecté pour consulter votre compte.", HttpStatus.UNAUTHORIZED);
    }
}
