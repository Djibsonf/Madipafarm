package com.namoragroup.controller;

import com.namoragroup.dto.request.ProduitRequest;
import com.namoragroup.model.Produit;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.service.ProduitService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/produits")
public class ProduitController {

    private final ProduitService service;

    public ProduitController(ProduitService service) {
        this.service = service;
    }

    @GetMapping
    public List<Produit> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? service.findAll() : service.findPublics();
    }

    @GetMapping("/categories")
    public List<String> categories() {
        return service.categoriesPubliques();
    }

    @GetMapping("/{id}")
    public Produit un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<Produit> creer(@Valid @RequestBody ProduitRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Produit modifier(@PathVariable Long id, @Valid @RequestBody ProduitRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/publication")
    public Produit publier(@PathVariable Long id, @RequestParam EtatPublication statut) {
        return service.publier(id, statut);
    }

    @PatchMapping("/{id}/vedette")
    public Produit vedette(@PathVariable Long id, @RequestParam boolean vedette) {
        return service.vedette(id, vedette);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
