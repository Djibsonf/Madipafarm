package com.namoragroup.controller;

import com.namoragroup.model.Animal;
import com.namoragroup.model.enums.EspeceAnimal;
import com.namoragroup.model.enums.EtatAnimal;
import com.namoragroup.model.enums.Sexe;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.AnimalService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/animaux")
public class AnimalController {

    private final AnimalService service;
    private final AccesExploitationService acces;

    public AnimalController(AnimalService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Animal> lister(@RequestParam(required = false) EspeceAnimal espece,
                               @RequestParam(required = false) Sexe sexe,
                               @RequestParam(required = false) EtatAnimal etat,
                               @RequestParam(required = false) String lot,
                               @RequestParam(required = false) Integer ageMinMois,
                               @RequestParam(required = false) Integer ageMaxMois,
                               @RequestParam(required = false) String recherche) {
        acces.exigerExploitation();
        return service.lister(espece, sexe, etat, lot, ageMinMois, ageMaxMois, recherche);
    }

    @GetMapping("/{id}")
    public Animal un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findById(id);
    }

    @GetMapping("/{id}/historique")
    public Map<String, Object> historique(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.historique(id);
    }

    @PostMapping
    public ResponseEntity<Animal> creer(@RequestBody Animal req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @PutMapping("/{id}")
    public Animal modifier(@PathVariable Long id, @RequestBody Animal req) {
        acces.exigerExploitation();
        return service.modifier(id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
