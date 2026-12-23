package com.namoragroup.controller;

import com.namoragroup.model.Mortalite;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.MortaliteService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/mortalites")
public class MortaliteController {

    private final MortaliteService service;
    private final AccesExploitationService acces;

    public MortaliteController(MortaliteService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Mortalite> lister(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
                                  @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        acces.exigerExploitation();
        return service.lister(debut, fin);
    }

    @PostMapping
    public ResponseEntity<Mortalite> creer(@RequestBody Mortalite req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
