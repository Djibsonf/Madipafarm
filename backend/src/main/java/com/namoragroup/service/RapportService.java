package com.namoragroup.service;

import com.namoragroup.dto.response.RapportProduitResponse;
import com.namoragroup.model.Client;
import com.namoragroup.model.Commande;
import com.namoragroup.model.Inscription;
import com.namoragroup.repository.CommandeLigneRepository;
import com.namoragroup.repository.CommandeRepository;
import com.namoragroup.repository.InscriptionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RapportService {

    private final CommandeRepository commandes;
    private final CommandeLigneRepository lignes;
    private final InscriptionRepository inscriptions;

    public RapportService(CommandeRepository commandes, CommandeLigneRepository lignes,
                          InscriptionRepository inscriptions) {
        this.commandes = commandes;
        this.lignes = lignes;
        this.inscriptions = inscriptions;
    }

    public List<Commande> commandes(LocalDateTime debut, LocalDateTime fin) {
        if (debut != null && fin != null) {
            return commandes.findByCreatedAtBetweenOrderByCreatedAtDesc(debut, fin);
        }
        return commandes.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public List<Inscription> inscriptions(Long formationId) {
        return formationId == null
                ? inscriptions.findAll(org.springframework.data.domain.Sort.by(
                        org.springframework.data.domain.Sort.Direction.DESC, "createdAt"))
                : inscriptions.findByFormationIdOrderByCreatedAtDesc(formationId);
    }

    public List<RapportProduitResponse> topProduits() {
        return lignes.topProduits().stream()
                .map(row -> new RapportProduitResponse(
                        String.valueOf(row[0]),
                        ((Number) row[1]).longValue(),
                        row[2] == null ? BigDecimal.ZERO : new BigDecimal(row[2].toString())))
                .toList();
    }

    public List<Client> clients() {
        return commandes.findAll().stream()
                .map(Commande::getClient)
                .filter(java.util.Objects::nonNull)
                .collect(java.util.stream.Collectors.toMap(Client::getId, c -> c, (a, b) -> a))
                .values().stream().sorted(java.util.Comparator.comparing(Client::getNom)).toList();
    }

    public String[] colonnesCommandes() {
        return new String[]{"Référence", "Date", "Client", "Téléphone", "Localité", "Statut", "Total FCFA", "Origine"};
    }

    public Object[] ligneCommande(Commande c) {
        return new Object[]{c.getReference(), c.getCreatedAt().toString(), c.getNomComplet(),
                c.getTelephoneClient(), c.getLocalite() == null ? "" : c.getLocalite(),
                c.getStatut().name(), c.getTotalEstime(), c.isManuelle() ? "Manuelle" : "Site web"};
    }

    public String[] colonnesInscriptions() {
        return new String[]{"Référence", "Date", "Formation", "Participant", "Téléphone", "Localité", "Statut", "Mode"};
    }

    public Object[] ligneInscription(Inscription i) {
        return new Object[]{i.getReference(), i.getCreatedAt().toString(),
                i.getFormation().getTitre(), i.getNomComplet(), i.getTelephone(),
                i.getLocalite() == null ? "" : i.getLocalite(), i.getStatut().name(), i.getMode().name()};
    }
}
