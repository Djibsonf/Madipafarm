package com.namoragroup.controller;

import com.namoragroup.model.Depense;
import com.namoragroup.model.enums.StatutValidation;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.DepenseService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/depenses")
public class DepenseController {

    private final DepenseService service;
    private final AccesExploitationService acces;

    public DepenseController(DepenseService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Depense> lister(@RequestParam(required = false) String categorie,
                                @RequestParam(required = false) StatutValidation statut,
                                @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        acces.exigerExploitation();
        return service.lister(categorie, statut, debut, fin);
    }

    @GetMapping("/{id}")
    public Depense un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Depense> creer(@RequestBody Depense req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Depense modifier(@PathVariable Long id, @RequestBody Depense req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    /** Validation financière définitive : réservée à l'administrateur. */
    @PatchMapping("/{id}/validation")
    public Depense valider(@PathVariable Long id, @RequestBody Map<String, String> body) {
        acces.exigerExploitation();
        StatutValidation statut = body.get("statut") == null ? null : StatutValidation.valueOf(body.get("statut"));
        return service.valider(id, statut);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
