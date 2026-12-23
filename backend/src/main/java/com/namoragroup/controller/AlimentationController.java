package com.namoragroup.controller;

import com.namoragroup.model.Aliment;
import com.namoragroup.model.DistributionAliment;
import com.namoragroup.model.Ration;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.AlimentationService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/alimentation")
public class AlimentationController {

    private final AlimentationService service;
    private final AccesExploitationService acces;

    public AlimentationController(AlimentationService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    // ---------- Aliments ----------

    @GetMapping("/aliments")
    public List<Aliment> aliments() {
        acces.exigerExploitation();
        return service.listerAliments();
    }

    @GetMapping("/aliments/{id}")
    public Aliment aliment(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findAliment(id);
    }

    @PostMapping("/aliments")
    public ResponseEntity<Aliment> creerAliment(@RequestBody Aliment req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerAliment(req));
    }

    @PutMapping("/aliments/{id}")
    public Aliment modifierAliment(@PathVariable Long id, @RequestBody Aliment req) {
        acces.exigerExploitation();
        return service.modifierAliment(id, req);
    }

    @DeleteMapping("/aliments/{id}")
    public ResponseEntity<Void> supprimerAliment(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerAliment(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Rations ----------

    @GetMapping("/rations")
    public List<Ration> rations() {
        acces.exigerExploitation();
        return service.listerRations();
    }

    @PostMapping("/rations")
    public ResponseEntity<Ration> creerRation(@RequestBody Ration req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerRation(req));
    }

    @PutMapping("/rations/{id}")
    public Ration modifierRation(@PathVariable Long id, @RequestBody Ration req) {
        acces.exigerExploitation();
        return service.modifierRation(id, req);
    }

    @DeleteMapping("/rations/{id}")
    public ResponseEntity<Void> supprimerRation(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerRation(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Distributions ----------

    @GetMapping("/distributions")
    public List<DistributionAliment> distributions(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                                   @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        acces.exigerExploitation();
        return service.listerDistributions(debut, fin);
    }

    @PostMapping("/distributions")
    public ResponseEntity<DistributionAliment> creerDistribution(@RequestBody DistributionAliment req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerDistribution(req));
    }

    @DeleteMapping("/distributions/{id}")
    public ResponseEntity<Void> supprimerDistribution(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerDistribution(id);
        return ResponseEntity.noContent().build();
    }
}
