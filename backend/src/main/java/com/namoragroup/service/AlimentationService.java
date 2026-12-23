package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Aliment;
import com.namoragroup.model.DistributionAliment;
import com.namoragroup.model.Ration;
import com.namoragroup.repository.AlimentRepository;
import com.namoragroup.repository.DistributionAlimentRepository;
import com.namoragroup.repository.RationRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class AlimentationService {

    private final AlimentRepository aliments;
    private final RationRepository rations;
    private final DistributionAlimentRepository distributions;
    private final AuditService audit;

    public AlimentationService(AlimentRepository aliments, RationRepository rations,
                               DistributionAlimentRepository distributions, AuditService audit) {
        this.aliments = aliments;
        this.rations = rations;
        this.distributions = distributions;
        this.audit = audit;
    }

    // ---------- Aliments ----------

    public List<Aliment> listerAliments() {
        return aliments.findAll(Sort.by(Sort.Direction.ASC, "nom"));
    }

    public Aliment findAliment(Long id) {
        return aliments.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Aliment introuvable."));
    }

    @Transactional
    public Aliment creerAliment(Aliment req) {
        if (req.getNom() == null || req.getNom().isBlank()) throw new BusinessException("Le nom de l'aliment est obligatoire.");
        if (req.getType() == null) throw new BusinessException("Le type d'aliment est obligatoire.");
        Aliment a = new Aliment();
        appliquerAliment(a, req);
        Aliment saved = aliments.save(a);
        audit.record("CREATION", "Aliment", saved.getId(), saved.getNom() + " — stock " + saved.getQuantiteStock() + " " + saved.getUnite());
        return saved;
    }

    @Transactional
    public Aliment modifierAliment(Long id, Aliment req) {
        Aliment a = findAliment(id);
        appliquerAliment(a, req);
        Aliment saved = aliments.save(a);
        audit.record("MODIFICATION", "Aliment", id, saved.getNom() + " — stock " + saved.getQuantiteStock());
        return saved;
    }

    @Transactional
    public void supprimerAliment(Long id) {
        Aliment a = findAliment(id);
        aliments.delete(a);
        audit.record("SUPPRESSION", "Aliment", id, a.getNom());
    }

    // ---------- Rations ----------

    public List<Ration> listerRations() {
        return rations.findAll(Sort.by(Sort.Direction.ASC, "nom"));
    }

    @Transactional
    public Ration creerRation(Ration req) {
        if (req.getNom() == null || req.getNom().isBlank()) throw new BusinessException("Le nom de la ration est obligatoire.");
        if (req.getAlimentId() != null) findAliment(req.getAlimentId());
        if (req.getQuantite() != null && req.getQuantite().signum() < 0) {
            throw new BusinessException("La quantité de la ration doit être positive.");
        }
        Ration r = new Ration();
        appliquerRation(r, req);
        Ration saved = rations.save(r);
        audit.record("CREATION", "Ration", saved.getId(), saved.getNom() + " (" + saved.getCible() + ")");
        return saved;
    }

    @Transactional
    public Ration modifierRation(Long id, Ration req) {
        Ration r = rations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ration introuvable."));
        appliquerRation(r, req);
        Ration saved = rations.save(r);
        audit.record("MODIFICATION", "Ration", id, saved.getNom());
        return saved;
    }

    @Transactional
    public void supprimerRation(Long id) {
        Ration r = rations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ration introuvable."));
        rations.delete(r);
        audit.record("SUPPRESSION", "Ration", id, r.getNom());
    }

    // ---------- Distributions ----------

    public List<DistributionAliment> listerDistributions(LocalDate debut, LocalDate fin) {
        return distributions.findAll(Sort.by(Sort.Direction.DESC, "dateDistribution")).stream()
                .filter(d -> debut == null || !d.getDateDistribution().isBefore(debut))
                .filter(d -> fin == null || !d.getDateDistribution().isAfter(fin))
                .toList();
    }

    /** Enregistre une distribution et déduit la quantité du stock de l'aliment. */
    @Transactional
    public DistributionAliment creerDistribution(DistributionAliment req) {
        if (req.getAlimentId() == null) throw new BusinessException("L'aliment distribué est obligatoire.");
        if (req.getDateDistribution() == null) throw new BusinessException("La date de distribution est obligatoire.");
        if (req.getQuantite() == null || req.getQuantite().signum() <= 0) {
            throw new BusinessException("La quantité distribuée doit être strictement positive.");
        }
        Aliment aliment = findAliment(req.getAlimentId());
        BigDecimal stock = aliment.getQuantiteStock() == null ? BigDecimal.ZERO : aliment.getQuantiteStock();
        if (stock.compareTo(req.getQuantite()) < 0) {
            throw new BusinessException("Stock insuffisant pour « " + aliment.getNom() + " » : "
                    + stock + " " + aliment.getUnite() + " disponible(s).");
        }
        aliment.setQuantiteStock(stock.subtract(req.getQuantite()));
        aliments.save(aliment);

        DistributionAliment d = new DistributionAliment();
        d.setAlimentId(req.getAlimentId());
        d.setDateDistribution(req.getDateDistribution());
        d.setQuantite(req.getQuantite());
        d.setCible(req.getCible());
        d.setObservations(req.getObservations());
        DistributionAliment saved = distributions.save(d);
        audit.record("CREATION", "DistributionAliment", saved.getId(),
                aliment.getNom() + " — " + saved.getQuantite() + " " + aliment.getUnite()
                        + (saved.getCible() == null ? "" : " pour " + saved.getCible())
                        + " — stock restant " + aliment.getQuantiteStock());
        return saved;
    }

    @Transactional
    public void supprimerDistribution(Long id) {
        DistributionAliment d = distributions.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Distribution introuvable."));
        Aliment aliment = findAliment(d.getAlimentId());
        aliment.setQuantiteStock((aliment.getQuantiteStock() == null ? BigDecimal.ZERO : aliment.getQuantiteStock())
                .add(d.getQuantite()));
        aliments.save(aliment);
        distributions.delete(d);
        audit.record("SUPPRESSION", "DistributionAliment", id, "Stock réintégré : " + d.getQuantite());
    }

    private void appliquerAliment(Aliment a, Aliment req) {
        if (req.getNom() != null && !req.getNom().isBlank()) a.setNom(req.getNom().trim());
        if (req.getType() != null) a.setType(req.getType());
        if (req.getUnite() != null && !req.getUnite().isBlank()) a.setUnite(req.getUnite());
        if (req.getQuantiteStock() != null) {
            if (req.getQuantiteStock().signum() < 0) throw new BusinessException("Le stock ne peut pas être négatif.");
            a.setQuantiteStock(req.getQuantiteStock());
        }
        if (req.getSeuilAlerte() != null) {
            if (req.getSeuilAlerte().signum() < 0) throw new BusinessException("Le seuil d'alerte ne peut pas être négatif.");
            a.setSeuilAlerte(req.getSeuilAlerte());
        }
        a.setObservations(req.getObservations());
    }

    private void appliquerRation(Ration r, Ration req) {
        if (req.getNom() != null && !req.getNom().isBlank()) r.setNom(req.getNom().trim());
        r.setCible(req.getCible());
        r.setAlimentId(req.getAlimentId());
        if (req.getQuantite() != null) {
            if (req.getQuantite().signum() < 0) throw new BusinessException("La quantité doit être positive.");
            r.setQuantite(req.getQuantite());
        }
        if (req.getUnite() != null && !req.getUnite().isBlank()) r.setUnite(req.getUnite());
        r.setObservations(req.getObservations());
    }
}
