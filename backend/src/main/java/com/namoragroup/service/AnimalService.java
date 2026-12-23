package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.*;
import com.namoragroup.model.enums.*;
import com.namoragroup.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.*;

@Service
public class AnimalService {

    private final AnimalRepository repository;
    private final EvenementSanitaireRepository sante;
    private final AccouplementRepository accouplements;
    private final GestationRepository gestations;
    private final NaissanceRepository naissances;
    private final MortaliteRepository mortalites;
    private final AuditService audit;

    public AnimalService(AnimalRepository repository, EvenementSanitaireRepository sante,
                         AccouplementRepository accouplements, GestationRepository gestations,
                         NaissanceRepository naissances, MortaliteRepository mortalites, AuditService audit) {
        this.repository = repository;
        this.sante = sante;
        this.accouplements = accouplements;
        this.gestations = gestations;
        this.naissances = naissances;
        this.mortalites = mortalites;
        this.audit = audit;
    }

    /** Recherche par espèce, sexe, âge (en mois), statut, lot et texte libre. */
    public List<Animal> lister(EspeceAnimal espece, Sexe sexe, EtatAnimal etat, String lot,
                               Integer ageMinMois, Integer ageMaxMois, String recherche) {
        String q = recherche == null ? "" : recherche.trim().toLowerCase();
        return repository.findAll(Sort.by(Sort.Direction.ASC, "identifiant")).stream()
                .filter(a -> espece == null || a.getEspece() == espece)
                .filter(a -> sexe == null || a.getSexe() == sexe)
                .filter(a -> etat == null || a.getEtat() == etat)
                .filter(a -> lot == null || lot.isBlank()
                        || (a.getLot() != null && a.getLot().equalsIgnoreCase(lot.trim())))
                .filter(a -> ageMinMois == null || ageMois(a) >= ageMinMois)
                .filter(a -> ageMaxMois == null || ageMois(a) <= ageMaxMois)
                .filter(a -> q.isEmpty()
                        || contient(a.getIdentifiant(), q) || contient(a.getNom(), q)
                        || contient(a.getRace(), q) || contient(a.getLot(), q)
                        || contient(a.getOrigine(), q))
                .toList();
    }

    public Animal findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Animal introuvable."));
    }

    @Transactional
    public Animal creer(Animal req) {
        String identifiant = req.getIdentifiant() == null ? "" : req.getIdentifiant().trim();
        if (identifiant.isEmpty()) throw new BusinessException("L'identifiant de l'animal est obligatoire.");
        if (repository.existsByIdentifiantIgnoreCase(identifiant)) {
            throw new BusinessException("Un animal existe déjà avec cet identifiant.", org.springframework.http.HttpStatus.CONFLICT);
        }
        Animal a = new Animal();
        a.setIdentifiant(identifiant);
        appliquer(a, req);
        if (a.getEtat() == null) a.setEtat(EtatAnimal.VIVANT);
        if (a.getEffectif() == null || a.getEffectif() < 1) a.setEffectif(1);
        Animal saved = repository.save(a);
        audit.record("CREATION", "Animal", saved.getId(),
                saved.getIdentifiant() + " — " + saved.getEspece() + (saved.getLot() == null ? "" : " (lot " + saved.getLot() + ")"));
        return saved;
    }

    @Transactional
    public Animal modifier(Long id, Animal req) {
        Animal a = findById(id);
        String identifiant = req.getIdentifiant() == null ? a.getIdentifiant() : req.getIdentifiant().trim();
        if (!identifiant.equalsIgnoreCase(a.getIdentifiant())
                && repository.existsByIdentifiantIgnoreCase(identifiant)) {
            throw new BusinessException("Un animal existe déjà avec cet identifiant.", org.springframework.http.HttpStatus.CONFLICT);
        }
        a.setIdentifiant(identifiant);
        appliquer(a, req);
        if (a.getEffectif() == null || a.getEffectif() < 1) a.setEffectif(1);
        Animal saved = repository.save(a);
        audit.record("MODIFICATION", "Animal", id, saved.getIdentifiant() + " (" + saved.getEtat() + ")");
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Animal a = findById(id);
        repository.delete(a);
        audit.record("SUPPRESSION", "Animal", id, a.getIdentifiant());
    }

    /** Historique complet : santé, reproduction, naissances et mortalités liées. */
    public Map<String, Object> historique(Long id) {
        Animal a = findById(id);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("animal", a);
        out.put("sante", sante.findByAnimalIdOrderByDateEvenementDesc(id));
        out.put("accouplements", accouplements.findByMaleIdOrFemelleIdOrderByDateSaillieDesc(id, id));
        out.put("gestations", gestations.findByFemelleIdOrderByDateDebutDesc(id));
        out.put("naissances", naissances.findByMereIdOrderByDateNaissanceDesc(id));
        out.put("descendants", naissances.findAll().stream()
                .filter(n -> id.equals(n.getMereId()) || id.equals(n.getPereId())).toList());
        out.put("mortalites", mortalites.findAll().stream()
                .filter(m -> id.equals(m.getAnimalId())).toList());
        return out;
    }

    /** Âge en mois calculé depuis la date de naissance ou l'âge estimé. */
    public static int ageMois(Animal a) {
        if (a.getDateNaissance() != null) {
            return (int) Math.max(0, Period.between(a.getDateNaissance(), LocalDate.now()).toTotalMonths());
        }
        return a.getAgeEstimeMois() == null ? 0 : a.getAgeEstimeMois();
    }

    private static boolean contient(String valeur, String q) {
        return valeur != null && valeur.toLowerCase().contains(q);
    }

    private void appliquer(Animal a, Animal req) {
        a.setNom(req.getNom());
        a.setEspece(req.getEspece());
        a.setRace(req.getRace());
        a.setSexe(req.getSexe());
        a.setDateNaissance(req.getDateNaissance());
        a.setAgeEstimeMois(req.getAgeEstimeMois());
        a.setPoids(req.getPoids());
        a.setCouleur(req.getCouleur());
        a.setCaracteristiques(req.getCaracteristiques());
        a.setPhotoUrl(req.getPhotoUrl());
        a.setDateAcquisition(req.getDateAcquisition());
        a.setModeAcquisition(req.getModeAcquisition());
        a.setOrigine(req.getOrigine());
        if (req.getEtat() != null) a.setEtat(req.getEtat());
        a.setObservations(req.getObservations());
        a.setLot(req.getLot());
        a.setEstGroupe(req.isEstGroupe());
        a.setEffectif(req.getEffectif());
        a.setMereId(req.getMereId());
        a.setPereId(req.getPereId());
        if (req.getEtat() == EtatAnimal.DECEDE && req.getDateDeces() != null) a.setDateDeces(req.getDateDeces());
    }
}
