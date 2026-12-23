package com.namoragroup.controller;

import com.namoragroup.model.Tache;
import com.namoragroup.model.enums.StatutTache;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.TacheService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/taches")
public class TacheController {

    private final TacheService service;
    private final AccesExploitationService acces;

    public TacheController(TacheService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Tache> lister(@RequestParam(required = false) String etat,
                              @RequestParam(required = false) Long employeId) {
        acces.exigerExploitation();
        return service.lister(etat, employeId);
    }

    @GetMapping("/{id}")
    public Tache un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Tache> creer(@RequestBody Tache req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Tache modifier(@PathVariable Long id, @RequestBody Tache req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/statut")
    public Tache changerStatut(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        acces.exigerExploitation();
        StatutTache statut = body.get("statut") == null ? null : StatutTache.valueOf(body.get("statut").toString());
        Integer avancement = body.get("avancement") == null ? null : Integer.valueOf(body.get("avancement").toString());
        String observations = body.get("observations") == null ? null : body.get("observations").toString();
        return service.changerStatut(id, statut, avancement, observations);
    }

    @PatchMapping("/{id}/valider")
    public Tache valider(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.valider(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
