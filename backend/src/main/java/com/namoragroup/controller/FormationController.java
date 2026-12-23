package com.namoragroup.controller;

import com.namoragroup.dto.request.FormationRequest;
import com.namoragroup.dto.response.FormationResponse;
import com.namoragroup.model.Formation;
import com.namoragroup.model.enums.StatutFormation;
import com.namoragroup.service.FormationService;
import com.namoragroup.service.InscriptionService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/formations")
public class FormationController {

    private final FormationService formations;
    private final InscriptionService inscriptions;

    public FormationController(FormationService formations, InscriptionService inscriptions) {
        this.formations = formations;
        this.inscriptions = inscriptions;
    }

    @GetMapping
    public List<FormationResponse> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? formations.findAll().stream().map(f -> formations.resume(f.getId())).toList()
                : formations.findPubliees();
    }

    @GetMapping("/{id}")
    public FormationResponse un(@PathVariable Long id) {
        return formations.resume(id);
    }

    @GetMapping("/{id}/inscriptions")
    public Object participants(@PathVariable Long id) {
        return inscriptions.findByFormation(id);
    }

    @PostMapping
    public ResponseEntity<Formation> creer(@Valid @RequestBody FormationRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formations.creer(req));
    }

    @PutMapping("/{id}")
    public Formation modifier(@PathVariable Long id, @Valid @RequestBody FormationRequest req) {
        return formations.modifier(id, req);
    }

    @PatchMapping("/{id}/statut")
    public Formation statut(@PathVariable Long id, @RequestParam StatutFormation statut) {
        return formations.changerStatut(id, statut);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        formations.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
