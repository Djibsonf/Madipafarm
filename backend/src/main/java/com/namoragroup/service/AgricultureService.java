package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Culture;
import com.namoragroup.model.OperationAgricole;
import com.namoragroup.model.Parcelle;
import com.namoragroup.model.enums.StatutCulture;
import com.namoragroup.model.enums.StatutOperation;
import com.namoragroup.repository.CultureRepository;
import com.namoragroup.repository.OperationAgricoleRepository;
import com.namoragroup.repository.ParcelleRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AgricultureService {

    private final ParcelleRepository parcelles;
    private final CultureRepository cultures;
    private final OperationAgricoleRepository operations;
    private final AuditService audit;

    public AgricultureService(ParcelleRepository parcelles, CultureRepository cultures,
                              OperationAgricoleRepository operations, AuditService audit) {
        this.parcelles = parcelles;
        this.cultures = cultures;
        this.operations = operations;
        this.audit = audit;
    }

    // ---------- Parcelles ----------

    public List<Parcelle> listerParcelles() {
        return parcelles.findAll(Sort.by(Sort.Direction.ASC, "nom"));
    }

    public Parcelle findParcelle(Long id) {
        return parcelles.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Parcelle introuvable."));
    }

    @Transactional
    public Parcelle creerParcelle(Parcelle req) {
        if (req.getNom() == null || req.getNom().isBlank()) throw new BusinessException("Le nom de la parcelle est obligatoire.");
        if (req.getSuperficie() != null && req.getSuperficie().signum() <= 0) {
            throw new BusinessException("La superficie doit être strictement positive.");
        }
        Parcelle p = new Parcelle();
        appliquerParcelle(p, req);
        Parcelle saved = parcelles.save(p);
        audit.record("CREATION", "Parcelle", saved.getId(), saved.getNom() + " — " + saved.getSuperficie() + " ha");
        return saved;
    }

    @Transactional
    public Parcelle modifierParcelle(Long id, Parcelle req) {
        Parcelle p = findParcelle(id);
        if (req.getSuperficie() != null && req.getSuperficie().signum() <= 0) {
            throw new BusinessException("La superficie doit être strictement positive.");
        }
        appliquerParcelle(p, req);
        Parcelle saved = parcelles.save(p);
        audit.record("MODIFICATION", "Parcelle", id, saved.getNom());
        return saved;
    }

    @Transactional
    public void supprimerParcelle(Long id) {
        Parcelle p = findParcelle(id);
        parcelles.delete(p);
        audit.record("SUPPRESSION", "Parcelle", id, p.getNom());
    }

    // ---------- Cultures ----------

    public List<Culture> listerCultures(Long parcelleId, StatutCulture statut) {
        return cultures.findAll(Sort.by(Sort.Direction.DESC, "dateSemis")).stream()
                .filter(c -> parcelleId == null || parcelleId.equals(c.getParcelleId()))
                .filter(c -> statut == null || c.getStatut() == statut)
                .toList();
    }

    @Transactional
    public Culture creerCulture(Culture req) {
        if (req.getParcelleId() == null) throw new BusinessException("La parcelle est obligatoire.");
        findParcelle(req.getParcelleId());
        if (req.getNom() == null || req.getNom().isBlank()) throw new BusinessException("Le nom de la culture est obligatoire.");
        Culture c = new Culture();
        appliquerCulture(c, req);
        Culture saved = cultures.save(c);
        audit.record("CREATION", "Culture", saved.getId(),
                saved.getNom() + " — parcelle #" + saved.getParcelleId() + " (" + saved.getStatut() + ")");
        return saved;
    }

    @Transactional
    public Culture modifierCulture(Long id, Culture req) {
        Culture c = cultures.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Culture introuvable."));
        if (req.getParcelleId() != null) findParcelle(req.getParcelleId());
        appliquerCulture(c, req);
        Culture saved = cultures.save(c);
        audit.record("MODIFICATION", "Culture", id, saved.getNom() + " (" + saved.getStatut() + ")");
        return saved;
    }

    /** Enregistre la récolte d'une culture et passe son statut à RECOLTEE. */
    @Transactional
    public Culture recolter(Long id, Culture req) {
        Culture c = cultures.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Culture introuvable."));
        if (req.getQuantiteRecoltee() == null || req.getQuantiteRecoltee().signum() <= 0) {
            throw new BusinessException("La quantité récoltée doit être strictement positive.");
        }
        c.setQuantiteRecoltee(req.getQuantiteRecoltee());
        if (req.getUnite() != null) c.setUnite(req.getUnite());
        c.setDateRecolteReelle(req.getDateRecolteReelle() == null ? LocalDate.now() : req.getDateRecolteReelle());
        c.setStatut(StatutCulture.RECOLTEE);
        if (req.getObservations() != null) c.setObservations(req.getObservations());
        Culture saved = cultures.save(c);
        audit.record("MODIFICATION", "Culture", id, "Récolte : " + saved.getQuantiteRecoltee()
                + " " + (saved.getUnite() == null ? "" : saved.getUnite()));
        return saved;
    }

    @Transactional
    public void supprimerCulture(Long id) {
        Culture c = cultures.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Culture introuvable."));
        cultures.delete(c);
        audit.record("SUPPRESSION", "Culture", id, c.getNom());
    }

    // ---------- Opérations agricoles ----------

    public List<OperationAgricole> listerOperations(Long parcelleId, Long cultureId) {
        return operations.findAll(Sort.by(Sort.Direction.DESC, "dateOperation")).stream()
                .filter(o -> parcelleId == null || parcelleId.equals(o.getParcelleId()))
                .filter(o -> cultureId == null || cultureId.equals(o.getCultureId()))
                .toList();
    }

    @Transactional
    public OperationAgricole creerOperation(OperationAgricole req) {
        if (req.getParcelleId() == null) throw new BusinessException("La parcelle est obligatoire.");
        findParcelle(req.getParcelleId());
        if (req.getType() == null) throw new BusinessException("Le type d'opération est obligatoire.");
        if (req.getDateOperation() == null) throw new BusinessException("La date de l'opération est obligatoire.");
        OperationAgricole o = new OperationAgricole();
        appliquerOperation(o, req);
        OperationAgricole saved = operations.save(o);
        audit.record("CREATION", "OperationAgricole", saved.getId(),
                saved.getType() + " — parcelle #" + saved.getParcelleId() + " le " + saved.getDateOperation()
                        + " (" + saved.getStatut() + ")");
        return saved;
    }

    @Transactional
    public OperationAgricole modifierOperation(Long id, OperationAgricole req) {
        OperationAgricole o = operations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opération agricole introuvable."));
        appliquerOperation(o, req);
        OperationAgricole saved = operations.save(o);
        audit.record("MODIFICATION", "OperationAgricole", id, saved.getType() + " du " + saved.getDateOperation()
                + " (" + saved.getStatut() + ")");
        return saved;
    }

    @Transactional
    public void supprimerOperation(Long id) {
        OperationAgricole o = operations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opération agricole introuvable."));
        operations.delete(o);
        audit.record("SUPPRESSION", "OperationAgricole", id, o.getType() + " du " + o.getDateOperation());
    }

    /** Historique d'une parcelle : cultures et opérations agricoles. */
    public Map<String, Object> historiqueParcelle(Long id) {
        Parcelle p = findParcelle(id);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("parcelle", p);
        out.put("cultures", cultures.findByParcelleIdOrderByDateSemisDesc(id));
        out.put("operations", operations.findByParcelleIdOrderByDateOperationDesc(id));
        return out;
    }

    private void appliquerParcelle(Parcelle p, Parcelle req) {
        if (req.getNom() != null && !req.getNom().isBlank()) p.setNom(req.getNom().trim());
        p.setSuperficie(req.getSuperficie());
        p.setLocalisation(req.getLocalisation());
        p.setObservations(req.getObservations());
    }

    private void appliquerCulture(Culture c, Culture req) {
        if (req.getParcelleId() != null) c.setParcelleId(req.getParcelleId());
        if (req.getNom() != null && !req.getNom().isBlank()) c.setNom(req.getNom().trim());
        c.setTypeCulture(req.getTypeCulture());
        c.setDateSemis(req.getDateSemis());
        c.setDatePlantation(req.getDatePlantation());
        c.setDateRecoltePrevue(req.getDateRecoltePrevue());
        c.setDateRecolteReelle(req.getDateRecolteReelle());
        c.setQuantiteRecoltee(req.getQuantiteRecoltee());
        c.setUnite(req.getUnite());
        if (req.getStatut() != null) c.setStatut(req.getStatut());
        c.setObservations(req.getObservations());
    }

    private void appliquerOperation(OperationAgricole o, OperationAgricole req) {
        if (req.getParcelleId() != null) o.setParcelleId(req.getParcelleId());
        o.setCultureId(req.getCultureId());
        if (req.getType() != null) o.setType(req.getType());
        if (req.getDateOperation() != null) o.setDateOperation(req.getDateOperation());
        if (req.getStatut() != null) o.setStatut(req.getStatut());
        else if (o.getStatut() == null) o.setStatut(StatutOperation.REALISEE);
        if (req.getQuantite() != null && req.getQuantite().signum() < 0) {
            throw new BusinessException("La quantité doit être positive.");
        }
        o.setQuantite(req.getQuantite());
        o.setUnite(req.getUnite());
        o.setObservations(req.getObservations());
    }
}
