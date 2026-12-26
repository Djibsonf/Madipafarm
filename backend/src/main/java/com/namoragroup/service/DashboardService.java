package com.namoragroup.service;

import com.namoragroup.dto.response.DashboardResponse;
import com.namoragroup.model.Commande;
import com.namoragroup.model.Inscription;
import com.namoragroup.model.enums.StatutCommande;
import com.namoragroup.model.enums.StatutFormation;
import com.namoragroup.model.enums.StatutInscription;
import com.namoragroup.repository.*;
import org.springframework.stereotype.Service;

import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class DashboardService {

    private final ClientRepository clients;
    private final ProduitRepository produits;
    private final CommandeRepository commandes;
    private final FormationRepository formations;
    private final InscriptionRepository inscriptions;
    private final MessageContactRepository messages;
    private final NotificationService notifications;
    private final FormationService formationService;

    public DashboardService(ClientRepository clients, ProduitRepository produits,
                            CommandeRepository commandes, FormationRepository formations,
                            InscriptionRepository inscriptions, MessageContactRepository messages,
                            NotificationService notifications, FormationService formationService) {
        this.clients = clients;
        this.produits = produits;
        this.commandes = commandes;
        this.formations = formations;
        this.inscriptions = inscriptions;
        this.messages = messages;
        this.notifications = notifications;
        this.formationService = formationService;
    }

    public DashboardResponse resume() {
        List<Commande> toutes = commandes.findAll();
        List<Inscription> inscrits = inscriptions.findAll();
        long places = formations.findByStatut(StatutFormation.PUBLIE).stream()
                .mapToLong(f -> Math.max(0, f.getPlacesMax() - formationService.placesOccupees(f.getId())))
                .sum();
        double ventes = toutes.stream().filter(c -> c.getStatut() != StatutCommande.ANNULEE)
                .mapToDouble(c -> c.getTotalEstime().doubleValue()).sum();

        Map<String, Long> commandesParStatut = new LinkedHashMap<>();
        for (StatutCommande s : StatutCommande.values()) {
            commandesParStatut.put(s.name(), toutes.stream().filter(c -> c.getStatut() == s).count());
        }
        Map<String, Long> inscriptionsParStatut = new LinkedHashMap<>();
        for (StatutInscription s : StatutInscription.values()) {
            inscriptionsParStatut.put(s.name(), inscrits.stream().filter(i -> i.getStatut() == s).count());
        }

        return new DashboardResponse(
                clients.count(),
                produits.count(),
                toutes.size(),
                commandes.countByStatut(StatutCommande.NOUVELLE),
                commandes.countByStatut(StatutCommande.CONFIRMEE),
                (long) ventes,
                formations.countByStatut(StatutFormation.PUBLIE),
                inscrits.size(),
                inscriptions.countByStatut(StatutInscription.EN_ATTENTE),
                places,
                messages.findByTraiteFalseAndArchiveFalseOrderByCreatedAtDesc().size(),
                notifications.countNonLues(),
                toutes.stream().limit(8).map(this::commandeMap).toList(),
                inscrits.stream().limit(8).map(this::inscriptionMap).toList(),
                messages.findByArchiveFalseOrderByCreatedAtDesc().stream().limit(6)
                        .map(m -> Map.<String, Object>of("id", m.getId(), "nom", m.getNom(),
                                "telephone", m.getTelephone(), "traite", m.isTraite(),
                                "createdAt", m.getCreatedAt())).toList(),
                evolution(toutes.stream().map(Commande::getCreatedAt).toList()),
                evolution(inscrits.stream().map(Inscription::getCreatedAt).toList()),
                commandesParStatut,
                inscriptionsParStatut
        );
    }

    private Map<String, Object> commandeMap(Commande c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("reference", c.getReference());
        m.put("nomClient", c.getNomComplet());
        m.put("telephoneClient", c.getTelephoneClient());
        m.put("localite", c.getLocalite());
        m.put("statut", c.getStatut());
        m.put("totalEstime", c.getTotalEstime());
        m.put("manuelle", c.isManuelle());
        m.put("createdAt", c.getCreatedAt());
        return m;
    }

    private Map<String, Object> inscriptionMap(Inscription i) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", i.getId());
        m.put("reference", i.getReference());
        m.put("nom", i.getNomComplet());
        m.put("telephone", i.getTelephone());
        m.put("formation", i.getFormation().getTitre());
        m.put("statut", i.getStatut());
        m.put("mode", i.getMode());
        m.put("createdAt", i.getCreatedAt());
        return m;
    }

    private List<Map<String, Object>> evolution(List<java.time.LocalDateTime> dates) {
        Map<YearMonth, Long> counts = dates.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        d -> YearMonth.from(d), java.util.stream.Collectors.counting()));
        List<Map<String, Object>> out = new ArrayList<>();
        YearMonth current = YearMonth.now();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            out.add(Map.of("mois", ym.format(fmt), "total", counts.getOrDefault(ym, 0L)));
        }
        return out;
    }
}
