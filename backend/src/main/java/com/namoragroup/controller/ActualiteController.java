package com.namoragroup.controller;

import com.namoragroup.dto.request.ActualiteRequest;
import com.namoragroup.model.Actualite;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.service.ActualiteService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/actualites")
public class ActualiteController {

    private final ActualiteService service;

    public ActualiteController(ActualiteService service) {
        this.service = service;
    }

    @GetMapping
    public List<Actualite> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? service.findAll() : service.findPubliees();
    }

    @GetMapping("/{id}")
    public Actualite un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Actualite> creer(@Valid @RequestBody ActualiteRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Actualite modifier(@PathVariable Long id, @Valid @RequestBody ActualiteRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/publication")
    public Actualite publier(@PathVariable Long id, @RequestParam EtatPublication statut) {
        return service.publier(id, statut);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
