package com.namoragroup.controller;

import com.namoragroup.model.Client;
import com.namoragroup.service.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Consultation seule : les fiches clients sont créées par les commandes/inscriptions, jamais par l'administrateur. */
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
            liste = liste.stream().filter(c -> c.getNomComplet().toLowerCase().contains(q)
                    || c.getTelephone().contains(q) || c.getEmail() != null && c.getEmail().toLowerCase().contains(q)).toList();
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
}
