package com.namoragroup.controller;

import com.namoragroup.model.EvenementSanitaire;
import com.namoragroup.model.enums.TypeEvenementSanitaire;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.SanteService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/sante")
public class SanteController {

    private final SanteService service;
    private final AccesExploitationService acces;

    public SanteController(SanteService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<EvenementSanitaire> lister(@RequestParam(required = false) Long animalId,
                                           @RequestParam(required = false) String lot,
                                           @RequestParam(required = false) TypeEvenementSanitaire type,
                                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                           @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        acces.exigerExploitation();
        return service.lister(animalId, lot, type, debut, fin);
    }

    @GetMapping("/animal/{animalId}")
    public List<EvenementSanitaire> historiqueAnimal(@PathVariable Long animalId) {
        acces.exigerExploitation();
        return service.historiqueAnimal(animalId);
    }

    @GetMapping("/{id}")
    public EvenementSanitaire un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<EvenementSanitaire> creer(@RequestBody EvenementSanitaire req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public EvenementSanitaire modifier(@PathVariable Long id, @RequestBody EvenementSanitaire req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/resolu")
    public EvenementSanitaire marquerResolu(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.marquerResolu(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
