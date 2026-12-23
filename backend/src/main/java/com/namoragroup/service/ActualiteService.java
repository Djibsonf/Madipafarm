package com.namoragroup.service;

import com.namoragroup.dto.request.ActualiteRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Actualite;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.repository.ActualiteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ActualiteService {

    private final ActualiteRepository repository;
    private final AuditService audit;

    public ActualiteService(ActualiteRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<Actualite> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "datePublication"));
    }

    public List<Actualite> findPubliees() {
        return repository.findByStatutOrderByDatePublicationDesc(EtatPublication.PUBLIE);
    }

    public Actualite findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Actualité introuvable."));
    }

    @Transactional
    public Actualite creer(ActualiteRequest req) {
        Actualite a = new Actualite();
        appliquer(a, req);
        Actualite saved = repository.save(a);
        audit.record("CREATION", "Actualite", saved.getId(), saved.getTitre());
        return saved;
    }

    @Transactional
    public Actualite modifier(Long id, ActualiteRequest req) {
        Actualite a = findById(id);
        appliquer(a, req);
        Actualite saved = repository.save(a);
        audit.record("MODIFICATION", "Actualite", id, saved.getTitre());
        return saved;
    }

    @Transactional
    public Actualite publier(Long id, EtatPublication statut) {
        Actualite a = findById(id);
        a.setStatut(statut);
        Actualite saved = repository.save(a);
        audit.record("PUBLICATION", "Actualite", id, "Statut : " + statut);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Actualite a = findById(id);
        repository.delete(a);
        audit.record("SUPPRESSION", "Actualite", id, a.getTitre());
    }

    private void appliquer(Actualite a, ActualiteRequest req) {
        a.setTitre(req.titre());
        a.setDescription(req.description());
        a.setCategorie(req.categorie());
        a.setImageUrl(req.imageUrl());
        if (req.datePublication() != null) a.setDatePublication(req.datePublication());
        if (req.statut() != null) a.setStatut(req.statut());
    }
}
