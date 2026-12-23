package com.namoragroup.controller;

import com.namoragroup.dto.request.CommandeRequest;
import com.namoragroup.dto.response.ConfirmationResponse;
import com.namoragroup.model.Commande;
import com.namoragroup.model.enums.StatutCommande;
import com.namoragroup.service.CommandeService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/commandes")
public class CommandeController {

    private final CommandeService service;

    public CommandeController(CommandeService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ConfirmationResponse> creer(@Valid @RequestBody CommandeRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req, false));
    }

    @PostMapping("/manuelle")
    public ResponseEntity<ConfirmationResponse> creerManuelle(@Valid @RequestBody CommandeRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req, true));
    }

    @GetMapping
    public List<Commande> lister(@RequestParam(required = false) StatutCommande statut,
                                 @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
                                 @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin) {
        return service.filtrer(statut, debut, fin);
    }

    @GetMapping("/reference/{reference}")
    public Commande parReference(@PathVariable String reference) {
        return service.findByReference(reference);
    }

    @GetMapping("/client/{clientId}")
    public List<Commande> parClient(@PathVariable Long clientId) {
        return service.findByClient(clientId);
    }

    @GetMapping("/{id}")
    public Commande un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PatchMapping("/{id}/statut")
    public Commande statut(@PathVariable Long id, @RequestParam StatutCommande statut) {
        return service.changerStatut(id, statut);
    }

    @PatchMapping("/{id}/observations")
    public Commande observer(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.observer(id, body.get("observations"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
