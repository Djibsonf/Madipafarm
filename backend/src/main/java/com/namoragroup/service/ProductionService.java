package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Production;
import com.namoragroup.model.enums.TypeProduction;
import com.namoragroup.repository.ProductionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ProductionService {

    private final ProductionRepository repository;
    private final AuditService audit;

    public ProductionService(ProductionRepository repository, AuditService audit) {
        this.repository = repository;
        this.audit = audit;
    }

    public List<Production> lister(TypeProduction type, LocalDate debut, LocalDate fin, String activite) {
        String a = activite == null ? "" : activite.trim().toLowerCase();
        return repository.findAll(Sort.by(Sort.Direction.DESC, "dateProduction")).stream()
                .filter(p -> type == null || p.getType() == type)
                .filter(p -> debut == null || !p.getDateProduction().isBefore(debut))
                .filter(p -> fin == null || !p.getDateProduction().isAfter(fin))
                .filter(p -> a.isEmpty() || (p.getActivite() != null && p.getActivite().toLowerCase().contains(a)))
                .toList();
    }

    public Production findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Production introuvable."));
    }

    @Transactional
    public Production creer(Production req) {
        valider(req);
        Production p = new Production();
        appliquer(p, req);
        Production saved = repository.save(p);
        audit.record("CREATION", "Production", saved.getId(),
                saved.getType() + " — " + saved.getQuantite() + " " + (saved.getUnite() == null ? "" : saved.getUnite())
                        + " le " + saved.getDateProduction());
        return saved;
    }

    @Transactional
    public Production modifier(Long id, Production req) {
        valider(req);
        Production p = findById(id);
        appliquer(p, req);
        Production saved = repository.save(p);
        audit.record("MODIFICATION", "Production", id,
                saved.getType() + " — " + saved.getQuantite() + " " + (saved.getUnite() == null ? "" : saved.getUnite()));
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Production p = findById(id);
        repository.delete(p);
        audit.record("SUPPRESSION", "Production", id, p.getType() + " du " + p.getDateProduction());
    }

    /** Évolution mensuelle des quantités produites sur les 6 derniers mois, par type. */
    public Map<String, Object> evolution() {
        List<Production> toutes = repository.findAll();
        Map<YearMonth, Map<TypeProduction, BigDecimal>> parMois = new LinkedHashMap<>();
        YearMonth courant = YearMonth.now();
        for (int i = 5; i >= 0; i--) parMois.put(courant.minusMonths(i), new EnumMap<>(TypeProduction.class));
        for (Production p : toutes) {
            YearMonth ym = YearMonth.from(p.getDateProduction());
            if (parMois.containsKey(ym)) {
                parMois.get(ym).merge(p.getType(), p.getQuantite(), BigDecimal::add);
            }
        }
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");
        List<Map<String, Object>> mois = new ArrayList<>();
        for (Map.Entry<YearMonth, Map<TypeProduction, BigDecimal>> e : parMois.entrySet()) {
            Map<String, Object> ligne = new LinkedHashMap<>();
            ligne.put("mois", e.getKey().format(fmt));
            Map<String, BigDecimal> valeurs = new LinkedHashMap<>();
            e.getValue().forEach((k, v) -> valeurs.put(k.name(), v));
            ligne.put("valeurs", valeurs);
            mois.add(ligne);
        }
        return Map.of("evolutionMensuelle", mois);
    }

    private void valider(Production req) {
        if (req.getType() == null) throw new BusinessException("Le type de production est obligatoire.");
        if (req.getDateProduction() == null) throw new BusinessException("La date de production est obligatoire.");
        if (req.getQuantite() == null || req.getQuantite().signum() <= 0) {
            throw new BusinessException("La quantité produite doit être strictement positive.");
        }
    }

    private void appliquer(Production p, Production req) {
        p.setType(req.getType());
        p.setDateProduction(req.getDateProduction());
        p.setQuantite(req.getQuantite());
        p.setUnite(req.getUnite());
        p.setActivite(req.getActivite());
        p.setObservations(req.getObservations());
    }
}
