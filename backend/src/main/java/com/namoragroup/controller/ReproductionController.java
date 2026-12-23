package com.namoragroup.controller;

import com.namoragroup.model.Accouplement;
import com.namoragroup.model.Gestation;
import com.namoragroup.model.Naissance;
import com.namoragroup.model.enums.StatutGestation;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.ReproductionService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reproduction")
public class ReproductionController {

    private final ReproductionService service;
    private final AccesExploitationService acces;

    public ReproductionController(ReproductionService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    // ---------- Accouplements ----------

    @GetMapping("/accouplements")
    public List<Accouplement> accouplements() {
        acces.exigerExploitation();
        return service.listerAccouplements();
    }

    @PostMapping("/accouplements")
    public ResponseEntity<Accouplement> creerAccouplement(@RequestBody Accouplement req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerAccouplement(req));
    }

    @PutMapping("/accouplements/{id}")
    public Accouplement modifierAccouplement(@PathVariable Long id, @RequestBody Accouplement req) {
        acces.exigerExploitation();
        return service.modifierAccouplement(id, req);
    }

    @DeleteMapping("/accouplements/{id}")
    public ResponseEntity<Void> supprimerAccouplement(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerAccouplement(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Gestations ----------

    @GetMapping("/gestations")
    public List<Gestation> gestations(@RequestParam(required = false) StatutGestation statut,
                                      @RequestParam(defaultValue = "false") boolean aVenir) {
        acces.exigerExploitation();
        return service.listerGestations(statut, aVenir);
    }

    @PostMapping("/gestations")
    public ResponseEntity<Gestation> creerGestation(@RequestBody Gestation req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerGestation(req));
    }

    @PutMapping("/gestations/{id}")
    public Gestation modifierGestation(@PathVariable Long id, @RequestBody Gestation req) {
        acces.exigerExploitation();
        return service.modifierGestation(id, req);
    }

    @DeleteMapping("/gestations/{id}")
    public ResponseEntity<Void> supprimerGestation(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerGestation(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Naissances ----------

    @GetMapping("/naissances")
    public List<Naissance> naissances(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        acces.exigerExploitation();
        return service.listerNaissances(debut, fin);
    }

    @PostMapping("/naissances")
    public ResponseEntity<Naissance> creerNaissance(@RequestBody Naissance req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerNaissance(req));
    }

    @PutMapping("/naissances/{id}")
    public Naissance modifierNaissance(@PathVariable Long id, @RequestBody Naissance req) {
        acces.exigerExploitation();
        return service.modifierNaissance(id, req);
    }

    @DeleteMapping("/naissances/{id}")
    public ResponseEntity<Void> supprimerNaissance(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerNaissance(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Historique reproductif ----------

    @GetMapping("/animal/{animalId}")
    public Map<String, Object> historiqueAnimal(@PathVariable Long animalId) {
        acces.exigerExploitation();
        return service.historiqueAnimal(animalId);
    }
}
