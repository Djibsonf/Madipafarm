package com.namoragroup.service;

import com.namoragroup.model.*;
import com.namoragroup.model.enums.*;
import com.namoragroup.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Calcule les alertes de l'exploitation à partir des données enregistrées. */
@Service
public class AlerteService {

    private final EvenementSanitaireRepository sante;
    private final GestationRepository gestations;
    private final CultureRepository cultures;
    private final ArticleStockRepository articles;
    private final AlimentRepository aliments;
    private final TacheRepository taches;
    private final OperationAgricoleRepository operationsAgri;
    private final AnimalRepository animaux;

    public AlerteService(EvenementSanitaireRepository sante, GestationRepository gestations,
                         CultureRepository cultures, ArticleStockRepository articles,
                         AlimentRepository aliments, TacheRepository taches,
                         OperationAgricoleRepository operationsAgri, AnimalRepository animaux) {
        this.sante = sante;
        this.gestations = gestations;
        this.cultures = cultures;
        this.articles = articles;
        this.aliments = aliments;
        this.taches = taches;
        this.operationsAgri = operationsAgri;
        this.animaux = animaux;
    }

    public List<Map<String, Object>> lister() {
        LocalDate today = LocalDate.now();
        List<Map<String, Object>> alertes = new ArrayList<>();

        // Santé : vaccinations, traitements et maladies
        for (EvenementSanitaire e : sante.findAll()) {
            String cible = libelleCible(e.getAnimalId(), e.getLot());
            if (e.getType() == TypeEvenementSanitaire.VACCINATION && e.getDateRappel() != null) {
                if (e.getDateRappel().isBefore(today)) {
                    alertes.add(alerte("VACCINATION", "CRITIQUE", "Vaccination en retard",
                            "Rappel de vaccination dépassé pour " + cible + " (" + e.getDateRappel() + ").",
                            e.getDateRappel(), "EvenementSanitaire", e.getId()));
                } else if (!e.getDateRappel().isAfter(today.plusDays(30))) {
                    alertes.add(alerte("VACCINATION", "AVERTISSEMENT", "Vaccination à effectuer",
                            "Vaccination prévue pour " + cible + " le " + e.getDateRappel() + ".",
                            e.getDateRappel(), "EvenementSanitaire", e.getId()));
                }
            }
            if (e.getType() == TypeEvenementSanitaire.TRAITEMENT && e.getDateRappel() != null) {
                if (e.getDateRappel().isBefore(today)) {
                    alertes.add(alerte("TRAITEMENT", "CRITIQUE", "Traitement à renouveler (en retard)",
                            "Traitement de " + cible + " à renouveler depuis le " + e.getDateRappel() + ".",
                            e.getDateRappel(), "EvenementSanitaire", e.getId()));
                } else if (!e.getDateRappel().isAfter(today.plusDays(7))) {
                    alertes.add(alerte("TRAITEMENT", "AVERTISSEMENT", "Traitement à renouveler",
                            "Renouvellement du traitement de " + cible + " prévu le " + e.getDateRappel() + ".",
                            e.getDateRappel(), "EvenementSanitaire", e.getId()));
                }
            }
            if (e.getType() == TypeEvenementSanitaire.MALADIE && !e.isResolu()) {
                alertes.add(alerte("MALADIE", "AVERTISSEMENT", "Animal malade",
                        cible + " — " + (e.getMaladie() == null ? "maladie déclarée" : e.getMaladie())
                                + " (depuis le " + e.getDateEvenement() + ").",
                        e.getDateEvenement(), "EvenementSanitaire", e.getId()));
            }
        }

        // Reproduction : mises bas proches
        for (Gestation g : gestations.findAll()) {
            if (g.getStatut() == StatutGestation.EN_COURS && g.getDateMiseBasPrevue() != null
                    && !g.getDateMiseBasPrevue().isAfter(today.plusDays(15))) {
                boolean retard = g.getDateMiseBasPrevue().isBefore(today);
                alertes.add(alerte("MISE_BAS", retard ? "CRITIQUE" : "AVERTISSEMENT",
                        retard ? "Mise bas attendue (en retard)" : "Mise bas prochaine attendue",
                        "Femelle " + libelleAnimal(g.getFemelleId()) + " — mise bas prévue le " + g.getDateMiseBasPrevue() + ".",
                        g.getDateMiseBasPrevue(), "Gestation", g.getId()));
            }
        }

        // Agriculture : récoltes et interventions programmées
        for (Culture c : cultures.findAll()) {
            if (c.getStatut() == StatutCulture.EN_COURS && c.getDateRecoltePrevue() != null
                    && !c.getDateRecoltePrevue().isAfter(today.plusDays(7))) {
                boolean retard = c.getDateRecoltePrevue().isBefore(today);
                alertes.add(alerte("RECOLTE", retard ? "CRITIQUE" : "AVERTISSEMENT",
                        retard ? "Récolte en retard" : "Récolte à effectuer",
                        "Culture « " + c.getNom() + " » — récolte prévue le " + c.getDateRecoltePrevue() + ".",
                        c.getDateRecoltePrevue(), "Culture", c.getId()));
            }
        }
        for (OperationAgricole o : operationsAgri.findAll()) {
            if (o.getStatut() == StatutOperation.PLANIFIEE && !o.getDateOperation().isAfter(today.plusDays(7))) {
                boolean retard = o.getDateOperation().isBefore(today);
                alertes.add(alerte("INTERVENTION", retard ? "CRITIQUE" : "AVERTISSEMENT",
                        "Intervention d'entretien programmée",
                        o.getType() + " — parcelle #" + o.getParcelleId() + " prévue le " + o.getDateOperation() + ".",
                        o.getDateOperation(), "OperationAgricole", o.getId()));
            }
        }

        // Stocks : seuils et péremptions
        for (ArticleStock a : articles.findAll()) {
            if (a.getSeuilAlerte() != null && a.getSeuilAlerte().signum() > 0
                    && a.getQuantite() != null && a.getQuantite().compareTo(a.getSeuilAlerte()) <= 0) {
                alertes.add(alerte("STOCK", "CRITIQUE", "Stock insuffisant",
                        "« " + a.getNom() + " » : " + a.getQuantite() + " " + (a.getUnite() == null ? "" : a.getUnite())
                                + " en stock (seuil " + a.getSeuilAlerte() + ").",
                        today, "ArticleStock", a.getId()));
            }
            if (a.getDatePeremption() != null && !a.getDatePeremption().isAfter(today.plusDays(30))) {
                boolean perime = a.getDatePeremption().isBefore(today);
                alertes.add(alerte("PEREMPTION", perime ? "CRITIQUE" : "AVERTISSEMENT",
                        perime ? "Produit périmé" : "Produit proche de la péremption",
                        "« " + a.getNom() + " » — date de péremption : " + a.getDatePeremption()
                                + (perime ? "." : " (dans " + ChronoUnit.DAYS.between(today, a.getDatePeremption()) + " jour(s))."),
                        a.getDatePeremption(), "ArticleStock", a.getId()));
            }
        }
        for (Aliment a : aliments.findAll()) {
            BigDecimal stock = a.getQuantiteStock() == null ? BigDecimal.ZERO : a.getQuantiteStock();
            if (a.getSeuilAlerte() != null && a.getSeuilAlerte().signum() > 0 && stock.compareTo(a.getSeuilAlerte()) <= 0) {
                alertes.add(alerte("ALIMENT", "CRITIQUE", "Stock alimentaire insuffisant",
                        "« " + a.getNom() + " » : " + stock + " " + (a.getUnite() == null ? "" : a.getUnite())
                                + " restant(s) (seuil " + a.getSeuilAlerte() + ").",
                        today, "Aliment", a.getId()));
            }
        }

        // Tâches en retard
        for (Tache t : taches.findAll()) {
            if (t.isEnRetard()) {
                alertes.add(alerte("TACHE", "CRITIQUE", "Tâche en retard",
                        "« " + t.getTitre() + " » — échéance dépassée depuis le " + t.getDateLimite() + ".",
                        t.getDateLimite(), "Tache", t.getId()));
            }
        }

        alertes.sort(Comparator
                .comparingInt((Map<String, Object> a) -> niveauOrdre((String) a.get("niveau")))
                .thenComparing(a -> String.valueOf(a.get("date"))));
        return alertes;
    }

    private static int niveauOrdre(String niveau) {
        return switch (niveau == null ? "" : niveau) {
            case "CRITIQUE" -> 0;
            case "AVERTISSEMENT" -> 1;
            default -> 2;
        };
    }

    private String libelleCible(Long animalId, String lot) {
        if (animalId != null) return libelleAnimal(animalId);
        return lot == null || lot.isBlank() ? "un animal" : "le lot " + lot;
    }

    private String libelleAnimal(Long id) {
        return animaux.findById(id).map(Animal::getIdentifiant).map(i -> "l'animal " + i).orElse("l'animal #" + id);
    }

    private Map<String, Object> alerte(String categorie, String niveau, String titre, String message,
                                       LocalDate date, String entite, Long entiteId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("categorie", categorie);
        m.put("niveau", niveau);
        m.put("titre", titre);
        m.put("message", message);
        m.put("date", date);
        m.put("entite", entite);
        m.put("entiteId", entiteId);
        return m;
    }
}
