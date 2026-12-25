package com.namoragroup.controller;

import com.namoragroup.dto.request.MessageRequest;
import com.namoragroup.model.MessageContact;
import com.namoragroup.service.*;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;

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

    /** Cache court de la vitrine : évite de recalculer toutes les sections à chaque visite. */
    private static final long CACHE_MS = 10_000L;
    private volatile Map<String, Object> cache;
    private volatile long cacheExpireAt;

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
    public ResponseEntity<Map<String, Object>> accueilAvecCache() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(10, TimeUnit.SECONDS).cachePublic())
                .body(accueil());
    }

    public Map<String, Object> accueil() {
        long maintenant = System.currentTimeMillis();
        Map<String, Object> courant = cache;
        if (courant != null && maintenant < cacheExpireAt) return courant;
        synchronized (this) {
            if (cache != null && System.currentTimeMillis() < cacheExpireAt) return cache;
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
            cache = data;
            cacheExpireAt = System.currentTimeMillis() + CACHE_MS;
            return data;
        }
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
