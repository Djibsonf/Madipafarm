package com.namoragroup.service;

import com.namoragroup.dto.request.TemoignageRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Temoignage;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.repository.TemoignageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TemoignageService {

    private final TemoignageRepository repository;
    private final AuditService audit;

    public TemoignageService(TemoignageRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<Temoignage> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.ASC, "ordreAffichage"));
    }

    public List<Temoignage> findPublies() {
        return repository.findByStatutOrderByOrdreAffichageAsc(EtatPublication.PUBLIE);
    }

    public Temoignage findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Témoignage introuvable."));
    }

    @Transactional
    public Temoignage creer(TemoignageRequest req) {
        Temoignage t = new Temoignage();
        appliquer(t, req);
        Temoignage saved = repository.save(t);
        audit.record("CREATION", "Temoignage", saved.getId(), saved.getNom());
        return saved;
    }

    @Transactional
    public Temoignage modifier(Long id, TemoignageRequest req) {
        Temoignage t = findById(id);
        appliquer(t, req);
        Temoignage saved = repository.save(t);
        audit.record("MODIFICATION", "Temoignage", id, saved.getNom());
        return saved;
    }

    @Transactional
    public Temoignage publier(Long id, EtatPublication statut) {
        Temoignage t = findById(id);
        t.setStatut(statut);
        Temoignage saved = repository.save(t);
        audit.record("PUBLICATION", "Temoignage", id, "Statut : " + statut);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Temoignage t = findById(id);
        repository.delete(t);
        audit.record("SUPPRESSION", "Temoignage", id, t.getNom());
    }

    private void appliquer(Temoignage t, TemoignageRequest req) {
        t.setNom(req.nom());
        t.setRole(req.role());
        t.setTexte(req.texte());
        t.setImageUrl(req.imageUrl());
        if (req.statut() != null) t.setStatut(req.statut());
        if (req.ordreAffichage() != null) t.setOrdreAffichage(req.ordreAffichage());
    }
}
