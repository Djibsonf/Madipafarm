package com.namoragroup.service;

import com.namoragroup.dto.request.ActiviteRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Activite;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.repository.ActiviteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ActiviteService {

    private final ActiviteRepository repository;
    private final AuditService audit;

    public ActiviteService(ActiviteRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<Activite> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.ASC, "ordreAffichage"));
    }

    public List<Activite> findPubliees() {
        return repository.findByStatutOrderByOrdreAffichageAsc(EtatPublication.PUBLIE);
    }

    public Activite findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Activité introuvable."));
    }

    public Activite findBySlug(String slug) {
        return repository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Activité introuvable."));
    }

    @Transactional
    public Activite creer(ActiviteRequest req) {
        Activite a = new Activite();
        appliquer(a, req);
        Activite saved = repository.save(a);
        audit.record("CREATION", "Activite", saved.getId(), saved.getTitre());
        return saved;
    }

    @Transactional
    public Activite modifier(Long id, ActiviteRequest req) {
        Activite a = findById(id);
        appliquer(a, req);
        Activite saved = repository.save(a);
        audit.record("MODIFICATION", "Activite", id, saved.getTitre());
        return saved;
    }

    @Transactional
    public Activite publier(Long id, EtatPublication statut) {
        Activite a = findById(id);
        a.setStatut(statut);
        Activite saved = repository.save(a);
        audit.record("PUBLICATION", "Activite", id, "Statut : " + statut);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Activite a = findById(id);
        repository.delete(a);
        audit.record("SUPPRESSION", "Activite", id, a.getTitre());
    }

    private void appliquer(Activite a, ActiviteRequest req) {
        a.setSlug(req.slug());
        a.setTitre(req.titre());
        a.setDescriptionCourte(req.descriptionCourte());
        a.setDescriptionDetaillee(req.descriptionDetaillee());
        a.setObjectifs(req.objectifs());
        a.setParticularites(req.particularites());
        a.setInformationsComplementaires(req.informationsComplementaires());
        a.setImageUrl(req.imageUrl());
        if (req.statut() != null) a.setStatut(req.statut());
        if (req.ordreAffichage() != null) a.setOrdreAffichage(req.ordreAffichage());
    }
}
