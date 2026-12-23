package com.namoragroup.service;

import com.namoragroup.dto.request.PageContenuRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.PageContenu;
import com.namoragroup.repository.PageContenuRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class PageContenuService {

    private final PageContenuRepository repository;
    private final AuditService audit;

    public PageContenuService(PageContenuRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<PageContenu> findAll() {
        return repository.findAllByOrderByCleAsc();
    }

    public List<PageContenu> findPubliees() {
        return findAll().stream()
                .filter(p -> p.getStatut() == com.namoragroup.model.enums.EtatPublication.PUBLIE).toList();
    }

    public Optional<PageContenu> findByCle(String cle) {
        return repository.findByCle(cle);
    }

    public PageContenu findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contenu de page introuvable."));
    }

    @Transactional
    public PageContenu creer(String cle, PageContenuRequest req) {
        PageContenu p = new PageContenu();
        p.setCle(cle);
        appliquer(p, req);
        PageContenu saved = repository.save(p);
        audit.record("CREATION", "PageContenu", saved.getId(), cle);
        return saved;
    }

    @Transactional
    public PageContenu modifierParCle(String cle, PageContenuRequest req) {
        PageContenu p = repository.findByCle(cle).orElseGet(() -> {
            PageContenu neuf = new PageContenu();
            neuf.setCle(cle);
            return neuf;
        });
        appliquer(p, req);
        PageContenu saved = repository.save(p);
        audit.record("MODIFICATION", "PageContenu", saved.getId(), cle);
        return saved;
    }

    @Transactional
    public PageContenu modifier(Long id, PageContenuRequest req) {
        PageContenu p = findById(id);
        appliquer(p, req);
        PageContenu saved = repository.save(p);
        audit.record("MODIFICATION", "PageContenu", id, p.getCle());
        return saved;
    }

    private void appliquer(PageContenu p, PageContenuRequest req) {
        p.setTitre(req.titre());
        p.setSousTitre(req.sousTitre());
        p.setTexte(req.texte());
        p.setImageUrl(req.imageUrl());
        if (req.statut() != null) p.setStatut(req.statut());
    }
}
