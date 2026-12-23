package com.namoragroup.service;

import com.namoragroup.dto.request.ProduitRequest;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Produit;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.repository.ProduitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProduitService {

    private final ProduitRepository repository;
    private final AuditService audit;

    public ProduitService(ProduitRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<Produit> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.ASC, "ordreAffichage"));
    }

    /** Catalogue vitrine : seuls les produits publiés et disponibles (règles 8 et 3.5). */
    public List<Produit> findPublics() {
        return repository.findByStatutAndDisponibleTrueOrderByOrdreAffichageAsc(EtatPublication.PUBLIE);
    }

    public List<String> categoriesPubliques() {
        return findPublics().stream().map(Produit::getCategorie).distinct().sorted().toList();
    }

    public Produit findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit introuvable."));
    }

    @Transactional
    public Produit creer(ProduitRequest req) {
        Produit p = new Produit();
        appliquer(p, req);
        Produit saved = repository.save(p);
        audit.record("CREATION", "Produit", saved.getId(), saved.getNom());
        return saved;
    }

    @Transactional
    public Produit modifier(Long id, ProduitRequest req) {
        Produit p = findById(id);
        appliquer(p, req);
        Produit saved = repository.save(p);
        audit.record("MODIFICATION", "Produit", id, saved.getNom());
        return saved;
    }

    @Transactional
    public Produit publier(Long id, EtatPublication statut) {
        Produit p = findById(id);
        p.setStatut(statut);
        Produit saved = repository.save(p);
        audit.record("PUBLICATION", "Produit", id, "Statut : " + statut);
        return saved;
    }

    @Transactional
    public Produit vedette(Long id, boolean vedette) {
        Produit p = findById(id);
        p.setEnVedette(vedette);
        Produit saved = repository.save(p);
        audit.record("MODIFICATION", "Produit", id, "Vedette : " + vedette);
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Produit p = findById(id);
        repository.delete(p);
        audit.record("SUPPRESSION", "Produit", id, p.getNom());
    }

    private void appliquer(Produit p, ProduitRequest req) {
        p.setNom(req.nom());
        p.setDescription(req.description());
        p.setCategorie(req.categorie());
        p.setPrix(req.prix() == null ? null : req.prix().compareTo(BigDecimal.ZERO) > 0 ? req.prix() : null);
        if (req.disponible() != null) p.setDisponible(req.disponible());
        if (req.enVedette() != null) p.setEnVedette(req.enVedette());
        if (req.statut() != null) p.setStatut(req.statut());
        if (req.images() != null) p.setImages(req.images());
        p.setInformationsComplementaires(req.informationsComplementaires());
        if (req.ordreAffichage() != null) p.setOrdreAffichage(req.ordreAffichage());
    }
}
