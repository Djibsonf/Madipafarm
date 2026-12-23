package com.namoragroup.controller;

import com.namoragroup.dto.request.TemoignageRequest;
import com.namoragroup.model.Temoignage;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.service.TemoignageService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/temoignages")
public class TemoignageController {

    private final TemoignageService service;

    public TemoignageController(TemoignageService service) {
        this.service = service;
    }

    @GetMapping
    public List<Temoignage> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? service.findAll() : service.findPublies();
    }

    @GetMapping("/{id}")
    public Temoignage un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Temoignage> creer(@Valid @RequestBody TemoignageRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Temoignage modifier(@PathVariable Long id, @Valid @RequestBody TemoignageRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/publication")
    public Temoignage publier(@PathVariable Long id, @RequestParam EtatPublication statut) {
        return service.publier(id, statut);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
