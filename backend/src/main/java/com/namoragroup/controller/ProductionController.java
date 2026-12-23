package com.namoragroup.controller;

import com.namoragroup.model.Production;
import com.namoragroup.model.enums.TypeProduction;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.ProductionService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productions")
public class ProductionController {

    private final ProductionService service;
    private final AccesExploitationService acces;

    public ProductionController(ProductionService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Production> lister(@RequestParam(required = false) TypeProduction type,
                                   @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                   @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin,
                                   @RequestParam(required = false) String activite) {
        acces.exigerExploitation();
        return service.lister(type, debut, fin, activite);
    }

    @GetMapping("/evolution")
    public Map<String, Object> evolution() {
        acces.exigerExploitation();
        return service.evolution();
    }

    @GetMapping("/{id}")
    public Production un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Production> creer(@RequestBody Production req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Production modifier(@PathVariable Long id, @RequestBody Production req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
