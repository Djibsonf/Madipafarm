package com.namoragroup.controller;

import com.namoragroup.dto.request.ClientRequest;
import com.namoragroup.model.Client;
import com.namoragroup.service.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientService clients;
    private final CommandeService commandes;
    private final InscriptionService inscriptions;

    public ClientController(ClientService clients, CommandeService commandes, InscriptionService inscriptions) {
        this.clients = clients;
        this.commandes = commandes;
        this.inscriptions = inscriptions;
    }

    @GetMapping
    public List<Client> lister(@RequestParam(required = false) String recherche) {
        List<Client> liste = clients.findAll();
        if (recherche != null && !recherche.isBlank()) {
            String q = recherche.toLowerCase();
            liste = liste.stream().filter(c -> c.getNom().toLowerCase().contains(q)
                    || c.getTelephone().contains(q)).toList();
        }
        return liste;
    }

    @GetMapping("/{id}")
    public Client un(@PathVariable Long id) {
        return clients.findById(id);
    }

    @GetMapping("/{id}/historique")
    public Map<String, Object> historique(@PathVariable Long id) {
        return clients.historique(id, commandes.findByClient(id), inscriptions.findByClient(id));
    }

    @PostMapping
    public ResponseEntity<Client> creerManuel(@Valid @RequestBody ClientRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clients.creerManuel(req));
    }

    @PutMapping("/{id}")
    public Client modifier(@PathVariable Long id, @Valid @RequestBody ClientRequest req) {
        return clients.modifier(id, req);
    }

    @PatchMapping("/{id}/actif")
    public Client actif(@PathVariable Long id, @RequestParam boolean actif) {
        return clients.changerActif(id, actif);
    }
}
