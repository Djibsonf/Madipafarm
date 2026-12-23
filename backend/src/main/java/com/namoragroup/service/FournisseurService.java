package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.BesoinApprovisionnement;
import com.namoragroup.model.Fournisseur;
import com.namoragroup.repository.BesoinApprovisionnementRepository;
import com.namoragroup.repository.FournisseurRepository;
import com.namoragroup.repository.MouvementStockRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class FournisseurService {

    private final FournisseurRepository fournisseurs;
    private final BesoinApprovisionnementRepository besoins;
    private final MouvementStockRepository mouvements;
    private final AuditService audit;

    public FournisseurService(FournisseurRepository fournisseurs, BesoinApprovisionnementRepository besoins,
                              MouvementStockRepository mouvements, AuditService audit) {
        this.fournisseurs = fournisseurs;
        this.besoins = besoins;
        this.mouvements = mouvements;
        this.audit = audit;
    }

    public List<Fournisseur> lister(String recherche) {
        String q = recherche == null ? "" : recherche.trim().toLowerCase();
        return fournisseurs.findAll(Sort.by(Sort.Direction.ASC, "raisonSociale")).stream()
                .filter(f -> q.isEmpty()
                        || (f.getRaisonSociale() != null && f.getRaisonSociale().toLowerCase().contains(q))
                        || (f.getTypeProduits() != null && f.getTypeProduits().toLowerCase().contains(q)))
                .toList();
    }

    public Fournisseur findById(Long id) {
        return fournisseurs.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Fournisseur introuvable."));
    }

    @Transactional
    public Fournisseur creer(Fournisseur req) {
        if (req.getRaisonSociale() == null || req.getRaisonSociale().isBlank()) {
            throw new BusinessException("Le nom ou la raison sociale est obligatoire.");
        }
        if (req.getTelephone() != null && !req.getTelephone().isBlank() && !req.getTelephone().matches("[0-9+ ]{6,20}")) {
            throw new BusinessException("Le numéro de téléphone est invalide.");
        }
        Fournisseur f = new Fournisseur();
        appliquer(f, req);
        Fournisseur saved = fournisseurs.save(f);
        audit.record("CREATION", "Fournisseur", saved.getId(), saved.getRaisonSociale());
        return saved;
    }

    @Transactional
    public Fournisseur modifier(Long id, Fournisseur req) {
        Fournisseur f = findById(id);
        appliquer(f, req);
        Fournisseur saved = fournisseurs.save(f);
        audit.record("MODIFICATION", "Fournisseur", id, saved.getRaisonSociale());
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Fournisseur f = findById(id);
        fournisseurs.delete(f);
        audit.record("SUPPRESSION", "Fournisseur", id, f.getRaisonSociale());
    }

    public List<BesoinApprovisionnement> listerBesoins(Long fournisseurId) {
        if (fournisseurId == null) return besoins.findAll(Sort.by(Sort.Direction.DESC, "dateBesoin"));
        return besoins.findByFournisseurIdOrderByDateBesoinDesc(fournisseurId);
    }

    @Transactional
    public BesoinApprovisionnement creerBesoin(BesoinApprovisionnement req) {
        if (req.getArticle() == null || req.getArticle().isBlank()) {
            throw new BusinessException("L'article demandé est obligatoire.");
        }
        if (req.getFournisseurId() != null) findById(req.getFournisseurId());
        if (req.getQuantite() != null && req.getQuantite().signum() <= 0) {
            throw new BusinessException("La quantité doit être strictement positive.");
        }
        BesoinApprovisionnement b = new BesoinApprovisionnement();
        b.setFournisseurId(req.getFournisseurId());
        b.setArticle(req.getArticle().trim());
        b.setQuantite(req.getQuantite());
        b.setUnite(req.getUnite());
        b.setDateBesoin(req.getDateBesoin());
        b.setStatut(req.getStatut() == null || req.getStatut().isBlank() ? "EN_ATTENTE" : req.getStatut());
        b.setObservations(req.getObservations());
        BesoinApprovisionnement saved = besoins.save(b);
        audit.record("CREATION", "BesoinApprovisionnement", saved.getId(),
                saved.getArticle() + (saved.getQuantite() == null ? "" : " — " + saved.getQuantite()
                        + " " + (saved.getUnite() == null ? "" : saved.getUnite())));
        return saved;
    }

    @Transactional
    public BesoinApprovisionnement modifierBesoin(Long id, BesoinApprovisionnement req) {
        BesoinApprovisionnement b = besoins.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Besoin d'approvisionnement introuvable."));
        if (req.getFournisseurId() != null) findById(req.getFournisseurId());
        if (req.getArticle() != null && !req.getArticle().isBlank()) b.setArticle(req.getArticle().trim());
        b.setFournisseurId(req.getFournisseurId());
        b.setQuantite(req.getQuantite());
        b.setUnite(req.getUnite());
        b.setDateBesoin(req.getDateBesoin());
        if (req.getStatut() != null && !req.getStatut().isBlank()) b.setStatut(req.getStatut());
        b.setObservations(req.getObservations());
        BesoinApprovisionnement saved = besoins.save(b);
        audit.record("MODIFICATION", "BesoinApprovisionnement", id, saved.getArticle() + " (" + saved.getStatut() + ")");
        return saved;
    }

    @Transactional
    public void supprimerBesoin(Long id) {
        BesoinApprovisionnement b = besoins.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Besoin d'approvisionnement introuvable."));
        besoins.delete(b);
        audit.record("SUPPRESSION", "BesoinApprovisionnement", id, b.getArticle());
    }

    /** Historique des approvisionnements (entrées de stock et besoins) d'un fournisseur. */
    public Map<String, Object> historique(Long id) {
        Fournisseur f = findById(id);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("fournisseur", f);
        out.put("approvisionnements", mouvements.findByFournisseurIdOrderByDateMouvementDesc(id));
        out.put("besoins", besoins.findByFournisseurIdOrderByDateBesoinDesc(id));
        return out;
    }

    private void appliquer(Fournisseur f, Fournisseur req) {
        if (req.getRaisonSociale() != null && !req.getRaisonSociale().isBlank()) f.setRaisonSociale(req.getRaisonSociale().trim());
        f.setNomContact(req.getNomContact());
        f.setTelephone(req.getTelephone());
        f.setAdresse(req.getAdresse());
        f.setTypeProduits(req.getTypeProduits());
        f.setObservations(req.getObservations());
    }
}
