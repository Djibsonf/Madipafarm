package com.namoragroup.controller;

import com.namoragroup.model.ArticleStock;
import com.namoragroup.model.MouvementStock;
import com.namoragroup.model.enums.CategorieStock;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.StockService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stocks")
public class StockController {

    private final StockService service;
    private final AccesExploitationService acces;

    public StockController(StockService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<ArticleStock> lister(@RequestParam(required = false) CategorieStock categorie,
                                     @RequestParam(required = false) String recherche) {
        acces.exigerExploitation();
        return service.lister(categorie, recherche);
    }

    @GetMapping("/{id}")
    public ArticleStock un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @GetMapping("/{id}/mouvements")
    public List<MouvementStock> mouvementsArticle(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.listerMouvements(id);
    }

    @GetMapping("/mouvements")
    public List<MouvementStock> mouvements(@RequestParam(required = false) Long articleId) {
        acces.exigerExploitation();
        return service.listerMouvements(articleId);
    }

    @PostMapping
    public ResponseEntity<ArticleStock> creer(@RequestBody ArticleStock req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public ArticleStock modifier(@PathVariable Long id, @RequestBody ArticleStock req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/mouvements")
    public ResponseEntity<MouvementStock> creerMouvement(@RequestBody MouvementStock req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerMouvement(req));
    }

    @DeleteMapping("/mouvements/{id}")
    public ResponseEntity<Void> supprimerMouvement(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerMouvement(id);
        return ResponseEntity.noContent().build();
    }
}
