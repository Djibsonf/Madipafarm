package com.namoragroup.service;

import com.namoragroup.dto.request.ParametresRequest;
import com.namoragroup.model.Parametres;
import com.namoragroup.repository.ParametresRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ParametresService {

    private final ParametresRepository repository;
    private final StorageService storage;
    private final AuditService audit;

    public ParametresService(ParametresRepository repository, StorageService storage, AuditService audit) {
        this.repository = repository;
        this.storage = storage;
        this.audit = audit;
    }

    public Parametres get() {
        return repository.findAll().stream().findFirst().orElseGet(() -> repository.save(new Parametres()));
    }

    @Transactional
    public Parametres modifier(ParametresRequest req) {
        Parametres p = get();
        if (req.nomPlateforme() != null) p.setNomPlateforme(req.nomPlateforme());
        if (req.logoUrl() != null) p.setLogoUrl(req.logoUrl());
        if (req.telephone() != null) p.setTelephone(req.telephone());
        if (req.whatsapp() != null) p.setWhatsapp(req.whatsapp());
        if (req.email() != null) p.setEmail(req.email());
        if (req.adresse() != null) p.setAdresse(req.adresse());
        if (req.facebook() != null) p.setFacebook(req.facebook());
        if (req.tiktok() != null) p.setTiktok(req.tiktok());
        if (req.instagram() != null) p.setInstagram(req.instagram());
        if (req.texteFooter() != null) p.setTexteFooter(req.texteFooter());
        if (req.notificationsActives() != null) p.setNotificationsActives(req.notificationsActives());
        Parametres saved = repository.save(p);
        audit.record("MODIFICATION", "Parametres", saved.getId(), "Paramètres généraux mis à jour");
        return saved;
    }

    @Transactional
    public Parametres changerLogo(MultipartFile file) {
        Parametres p = get();
        p.setLogoUrl(storage.storeSimpleImage(file));
        Parametres saved = repository.save(p);
        audit.record("MODIFICATION", "Parametres", saved.getId(), "Logo mis à jour");
        return saved;
    }
}
