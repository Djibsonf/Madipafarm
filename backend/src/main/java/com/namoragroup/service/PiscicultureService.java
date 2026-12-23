package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Bassin;
import com.namoragroup.model.OperationBassin;
import com.namoragroup.repository.BassinRepository;
import com.namoragroup.repository.OperationBassinRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class PiscicultureService {

    private final BassinRepository bassins;
    private final OperationBassinRepository operations;
    private final AuditService audit;

    public PiscicultureService(BassinRepository bassins, OperationBassinRepository operations, AuditService audit) {
        this.bassins = bassins;
        this.operations = operations;
        this.audit = audit;
    }

    public List<Bassin> listerBassins() {
        return bassins.findAll(Sort.by(Sort.Direction.ASC, "nom"));
    }

    public Bassin findBassin(Long id) {
        return bassins.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bassin introuvable."));
    }

    @Transactional
    public Bassin creerBassin(Bassin req) {
        if (req.getNom() == null || req.getNom().isBlank()) throw new BusinessException("Le nom du bassin est obligatoire.");
        Bassin b = new Bassin();
        appliquerBassin(b, req);
        Bassin saved = bassins.save(b);
        audit.record("CREATION", "Bassin", saved.getId(), saved.getNom());
        return saved;
    }

    @Transactional
    public Bassin modifierBassin(Long id, Bassin req) {
        Bassin b = findBassin(id);
        appliquerBassin(b, req);
        Bassin saved = bassins.save(b);
        audit.record("MODIFICATION", "Bassin", id, saved.getNom());
        return saved;
    }

    @Transactional
    public void supprimerBassin(Long id) {
        Bassin b = findBassin(id);
        bassins.delete(b);
        audit.record("SUPPRESSION", "Bassin", id, b.getNom());
    }

    public List<OperationBassin> listerOperations(Long bassinId) {
        if (bassinId == null) return operations.findAll(Sort.by(Sort.Direction.DESC, "dateOperation"));
        return operations.findByBassinIdOrderByDateOperationDesc(bassinId);
    }

    @Transactional
    public OperationBassin creerOperation(OperationBassin req) {
        if (req.getBassinId() == null) throw new BusinessException("Le bassin est obligatoire.");
        findBassin(req.getBassinId());
        if (req.getType() == null) throw new BusinessException("Le type d'opération est obligatoire.");
        if (req.getDateOperation() == null) throw new BusinessException("La date de l'opération est obligatoire.");
        if (req.getQuantite() != null && req.getQuantite().signum() < 0) {
            throw new BusinessException("La quantité doit être positive.");
        }
        if (req.getNombrePoissons() != null && req.getNombrePoissons() < 0) {
            throw new BusinessException("Le nombre de poissons doit être positif.");
        }
        OperationBassin o = new OperationBassin();
        o.setBassinId(req.getBassinId());
        o.setType(req.getType());
        o.setDateOperation(req.getDateOperation());
        o.setEspece(req.getEspece());
        o.setNombrePoissons(req.getNombrePoissons());
        o.setQuantite(req.getQuantite());
        o.setUnite(req.getUnite());
        o.setParametreEau(req.getParametreEau());
        o.setObservations(req.getObservations());
        OperationBassin saved = operations.save(o);
        audit.record("CREATION", "OperationBassin", saved.getId(),
                saved.getType() + " — bassin #" + saved.getBassinId() + " le " + saved.getDateOperation());
        return saved;
    }

    @Transactional
    public OperationBassin modifierOperation(Long id, OperationBassin req) {
        OperationBassin o = operations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opération de bassin introuvable."));
        if (req.getBassinId() != null) findBassin(req.getBassinId());
        if (req.getType() != null) o.setType(req.getType());
        if (req.getDateOperation() != null) o.setDateOperation(req.getDateOperation());
        if (req.getBassinId() != null) o.setBassinId(req.getBassinId());
        o.setEspece(req.getEspece());
        o.setNombrePoissons(req.getNombrePoissons());
        o.setQuantite(req.getQuantite());
        o.setUnite(req.getUnite());
        o.setParametreEau(req.getParametreEau());
        o.setObservations(req.getObservations());
        OperationBassin saved = operations.save(o);
        audit.record("MODIFICATION", "OperationBassin", id, saved.getType() + " du " + saved.getDateOperation());
        return saved;
    }

    @Transactional
    public void supprimerOperation(Long id) {
        OperationBassin o = operations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Opération de bassin introuvable."));
        operations.delete(o);
        audit.record("SUPPRESSION", "OperationBassin", id, o.getType() + " du " + o.getDateOperation());
    }

    /** Historique complet d'un bassin. */
    public Map<String, Object> historiqueBassin(Long id) {
        Bassin b = findBassin(id);
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("bassin", b);
        out.put("operations", operations.findByBassinIdOrderByDateOperationDesc(id));
        return out;
    }

    private void appliquerBassin(Bassin b, Bassin req) {
        if (req.getNom() != null && !req.getNom().isBlank()) b.setNom(req.getNom().trim());
        b.setEspecePrincipale(req.getEspecePrincipale());
        if (req.getSuperficie() != null && req.getSuperficie().signum() < 0) {
            throw new BusinessException("La superficie doit être positive.");
        }
        b.setSuperficie(req.getSuperficie());
        b.setProfondeur(req.getProfondeur());
        b.setCapacite(req.getCapacite());
        b.setLocalisation(req.getLocalisation());
        b.setObservations(req.getObservations());
    }
}
