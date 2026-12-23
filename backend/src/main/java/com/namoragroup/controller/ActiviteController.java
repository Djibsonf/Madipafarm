package com.namoragroup.controller;

import com.namoragroup.dto.request.ActiviteRequest;
import com.namoragroup.model.Activite;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.service.ActiviteService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/activites")
public class ActiviteController {

    private final ActiviteService service;

    public ActiviteController(ActiviteService service) {
        this.service = service;
    }

    @GetMapping
    public List<Activite> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? service.findAll() : service.findPubliees();
    }

    @GetMapping("/slug/{slug}")
    public Activite parSlug(@PathVariable String slug) {
        return service.findBySlug(slug);
    }

    @GetMapping("/{id}")
    public Activite un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Activite> creer(@Valid @RequestBody ActiviteRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Activite modifier(@PathVariable Long id, @Valid @RequestBody ActiviteRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/publication")
    public Activite publier(@PathVariable Long id, @RequestParam EtatPublication statut) {
        return service.publier(id, statut);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
