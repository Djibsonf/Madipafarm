package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Depense;
import com.namoragroup.model.enums.StatutValidation;
import com.namoragroup.repository.DepenseRepository;
import com.namoragroup.repository.FournisseurRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DepenseService {

    private final DepenseRepository repository;
    private final FournisseurRepository fournisseurs;
    private final AccesExploitationService acces;
    private final AuditService audit;

    public DepenseService(DepenseRepository repository, FournisseurRepository fournisseurs,
                          AccesExploitationService acces, AuditService audit) {
        this.repository = repository;
        this.fournisseurs = fournisseurs;
        this.acces = acces;
        this.audit = audit;
    }

    public List<Depense> lister(String categorie, StatutValidation statut, LocalDate debut, LocalDate fin) {
        String c = categorie == null ? "" : categorie.trim().toLowerCase();
        return repository.findAll(Sort.by(Sort.Direction.DESC, "dateDepense")).stream()
                .filter(d -> statut == null || d.getStatutValidation() == statut)
                .filter(d -> c.isEmpty() || (d.getCategorie() != null && d.getCategorie().toLowerCase().contains(c)))
                .filter(d -> debut == null || !d.getDateDepense().isBefore(debut))
                .filter(d -> fin == null || !d.getDateDepense().isAfter(fin))
                .toList();
    }

    public Depense findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dépense introuvable."));
    }

    @Transactional
    public Depense creer(Depense req) {
        valider(req);
        Depense d = new Depense();
        appliquer(d, req);
        d.setStatutValidation(StatutValidation.EN_ATTENTE);
        Depense saved = repository.save(d);
        audit.record("CREATION", "Depense", saved.getId(),
                saved.getLibelle() + " — " + saved.getMontant() + " FCFA (" + saved.getCategorie() + ")");
        return saved;
    }

    @Transactional
    public Depense modifier(Long id, Depense req) {
        Depense d = findById(id);
        if (d.getStatutValidation() == StatutValidation.VALIDEE) {
            throw new BusinessException("Une dépense validée ne peut plus être modifiée.");
        }
        valider(req);
        appliquer(d, req);
        Depense saved = repository.save(d);
        audit.record("MODIFICATION", "Depense", id, saved.getLibelle() + " — " + saved.getMontant() + " FCFA");
        return saved;
    }

    /** Validation financière définitive : réservée à l'administrateur. */
    @Transactional
    public Depense valider(Long id, StatutValidation statut) {
        acces.exigerAdmin();
        if (statut == null || statut == StatutValidation.EN_ATTENTE) {
            throw new BusinessException("Statut de validation invalide.");
        }
        Depense d = findById(id);
        d.setStatutValidation(statut);
        d.setValidePar(acces.acteur());
        d.setDateValidation(LocalDateTime.now());
        Depense saved = repository.save(d);
        audit.record("MODIFICATION", "Depense", id, "Validation : " + statut);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Depense d = findById(id);
        if (d.getStatutValidation() == StatutValidation.VALIDEE) {
            throw new BusinessException("Une dépense validée ne peut pas être supprimée.");
        }
        repository.delete(d);
        audit.record("SUPPRESSION", "Depense", id, d.getLibelle());
    }

    private void valider(Depense req) {
        if (req.getLibelle() == null || req.getLibelle().isBlank()) throw new BusinessException("Le libellé est obligatoire.");
        if (req.getCategorie() == null || req.getCategorie().isBlank()) throw new BusinessException("La catégorie est obligatoire.");
        if (req.getMontant() == null || req.getMontant().signum() <= 0) {
            throw new BusinessException("Le montant doit être strictement positif.");
        }
        if (req.getDateDepense() == null) throw new BusinessException("La date de la dépense est obligatoire.");
        if (req.getFournisseurId() != null && !fournisseurs.existsById(req.getFournisseurId())) {
            throw new BusinessException("Fournisseur introuvable.");
        }
    }

    private void appliquer(Depense d, Depense req) {
        d.setLibelle(req.getLibelle().trim());
        d.setCategorie(req.getCategorie().trim());
        d.setMontant(req.getMontant());
        d.setDateDepense(req.getDateDepense());
        d.setFournisseurId(req.getFournisseurId());
        d.setFournisseurNom(req.getFournisseurNom());
        d.setJustificatifUrl(req.getJustificatifUrl());
        d.setObservations(req.getObservations());
    }
}
