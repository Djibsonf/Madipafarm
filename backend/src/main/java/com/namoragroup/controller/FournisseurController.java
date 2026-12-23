package com.namoragroup.controller;

import com.namoragroup.model.BesoinApprovisionnement;
import com.namoragroup.model.Fournisseur;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.FournisseurService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/fournisseurs")
public class FournisseurController {

    private final FournisseurService service;
    private final AccesExploitationService acces;

    public FournisseurController(FournisseurService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Fournisseur> lister(@RequestParam(required = false) String recherche) {
        acces.exigerExploitation();
        return service.lister(recherche);
    }

    @GetMapping("/{id}")
    public Fournisseur un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @GetMapping("/{id}/historique")
    public Map<String, Object> historique(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.historique(id);
    }

    @PostMapping
    public ResponseEntity<Fournisseur> creer(@RequestBody Fournisseur req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Fournisseur modifier(@PathVariable Long id, @RequestBody Fournisseur req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Besoins d'approvisionnement ----------

    @GetMapping("/besoins")
    public List<BesoinApprovisionnement> besoins(@RequestParam(required = false) Long fournisseurId) {
        acces.exigerExploitation();
        return service.listerBesoins(fournisseurId);
    }

    @PostMapping("/besoins")
    public ResponseEntity<BesoinApprovisionnement> creerBesoin(@RequestBody BesoinApprovisionnement req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerBesoin(req));
    }

    @PutMapping("/besoins/{id}")
    public BesoinApprovisionnement modifierBesoin(@PathVariable Long id, @RequestBody BesoinApprovisionnement req) {
        acces.exigerExploitation();
        return service.modifierBesoin(id, req);
    }

    @DeleteMapping("/besoins/{id}")
    public ResponseEntity<Void> supprimerBesoin(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerBesoin(id);
        return ResponseEntity.noContent().build();
    }
}
