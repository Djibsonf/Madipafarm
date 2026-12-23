package com.namoragroup.service;

import com.namoragroup.dto.request.PhotoGalerieRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.PhotoGalerie;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.repository.PhotoGalerieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
public class GalerieService {

    private final PhotoGalerieRepository repository;
    private final StorageService storage;
    private final AuditService audit;

    public GalerieService(PhotoGalerieRepository repository, StorageService storage, AuditService audit) {
        this.repository = repository;
        this.storage = storage;
        this.audit = audit;
    }

    public List<PhotoGalerie> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.ASC, "ordreAffichage"));
    }

    /** Règle 9 : seules les images publiées apparaissent sur la vitrine. */
    public List<PhotoGalerie> findPubliees() {
        return repository.findByStatutOrderByOrdreAffichageAscCreatedAtDesc(EtatPublication.PUBLIE);
    }

    public PhotoGalerie findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Photo introuvable."));
    }

    @Transactional
    public List<PhotoGalerie> ajouterPhotos(List<MultipartFile> fichiers, PhotoGalerieRequest req) {
        if (fichiers == null || fichiers.isEmpty()) {
            throw new com.namoragroup.exception.BusinessException("Aucune image fournie.");
        }
        List<PhotoGalerie> creees = new ArrayList<>();
        for (MultipartFile fichier : fichiers) {
            StorageService.ImageResult img = storage.storeWebp(fichier);
            PhotoGalerie p = new PhotoGalerie();
            appliquer(p, req);
            p.setUrl(img.url());
            p.setMiniatureUrl(img.miniatureUrl());
            if (req.statut() != null) p.setStatut(req.statut());
            PhotoGalerie saved = repository.save(p);
            audit.record("CREATION", "PhotoGalerie", saved.getId(), saved.getTitre() + " (" + img.url() + ")");
            creees.add(saved);
        }
        return creees;
    }

    @Transactional
    public PhotoGalerie modifier(Long id, PhotoGalerieRequest req) {
        PhotoGalerie p = findById(id);
        appliquer(p, req);
        if (req.statut() != null) p.setStatut(req.statut());
        PhotoGalerie saved = repository.save(p);
        audit.record("MODIFICATION", "PhotoGalerie", id, saved.getTitre());
        return saved;
    }

    @Transactional
    public PhotoGalerie publier(Long id, EtatPublication statut) {
        PhotoGalerie p = findById(id);
        p.setStatut(statut);
        PhotoGalerie saved = repository.save(p);
        audit.record("PUBLICATION", "PhotoGalerie", id, "Statut : " + statut);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        PhotoGalerie p = findById(id);
        storage.supprimer(p.getUrl());
        storage.supprimer(p.getMiniatureUrl());
        repository.delete(p);
        audit.record("SUPPRESSION", "PhotoGalerie", id, p.getTitre());
    }

    private void appliquer(PhotoGalerie p, PhotoGalerieRequest req) {
        p.setTitre(req.titre());
        p.setDescription(req.description());
        if (req.categorie() != null) p.setCategorie(req.categorie());
        if (req.ordreAffichage() != null) p.setOrdreAffichage(req.ordreAffichage());
    }
}
