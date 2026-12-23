package com.namoragroup.controller;

import com.namoragroup.dto.request.MessageRequest;
import com.namoragroup.model.MessageContact;
import com.namoragroup.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

/** Données publiques de la vitrine + réception du formulaire de contact. */
@RestController
public class PublicController {

    private final ParametresService parametres;
    private final PageContenuService pages;
    private final ActiviteService activites;
    private final ProduitService produits;
    private final FormationService formations;
    private final GalerieService galerie;
    private final ActualiteService actualites;
    private final TemoignageService temoignages;
    private final MessageService messages;

    public PublicController(ParametresService parametres, PageContenuService pages,
                            ActiviteService activites, ProduitService produits,
                            FormationService formations, GalerieService galerie,
                            ActualiteService actualites, TemoignageService temoignages,
                            MessageService messages) {
        this.parametres = parametres;
        this.pages = pages;
        this.activites = activites;
        this.produits = produits;
        this.formations = formations;
        this.galerie = galerie;
        this.actualites = actualites;
        this.temoignages = temoignages;
        this.messages = messages;
    }

    @GetMapping({"/api/public/home", "/api/home"})
    public Map<String, Object> accueil() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("parametres", parametres.get());
        data.put("pages", pages.findPubliees());
        data.put("activites", activites.findPubliees());
        data.put("produits", produits.findPublics());
        data.put("categoriesProduits", produits.categoriesPubliques());
        data.put("formations", formations.findPubliees());
        data.put("galerie", galerie.findPubliees());
        data.put("actualites", actualites.findPubliees());
        data.put("temoignages", temoignages.findPublies());
        return data;
    }

    @GetMapping("/api/public")
    public Map<String, Object> tout() {
        return accueil();
    }

    @PostMapping({"/api/contact", "/api/public/contact"})
    public ResponseEntity<MessageContact> contact(@Valid @RequestBody MessageRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(messages.creer(req));
    }
}
