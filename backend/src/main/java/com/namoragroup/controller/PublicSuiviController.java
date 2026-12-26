package com.namoragroup.controller;

import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Commande;
import com.namoragroup.model.Inscription;
import com.namoragroup.service.CommandeService;
import com.namoragroup.service.InscriptionService;
import com.namoragroup.util.WhatsappUtil;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.LinkedHashMap;
import java.util.Map;

/** Suivi sans connexion : par référence + téléphone, ou par lien sécurisé (jeton opaque). */
@RestController
@RequestMapping("/api/public/suivi")
public class PublicSuiviController {

    private final CommandeService commandes;
    private final InscriptionService inscriptions;

    public PublicSuiviController(CommandeService commandes, InscriptionService inscriptions) {
        this.commandes = commandes;
        this.inscriptions = inscriptions;
    }

    @PostMapping
    public Map<String, Object> parReference(@RequestBody Map<String, String> body) {
        String ref = body.getOrDefault("reference", "").trim();
        String tel = WhatsappUtil.normaliser(body.get("telephone"));
        if (ref.isEmpty() || tel.isEmpty()) {
            throw new ResourceNotFoundException("Aucune demande ne correspond à ces informations.");
        }
        if (ref.toUpperCase().startsWith("MF-")) {
            Commande c = commandes.findByReference(ref);
            if (!tel.equals(c.getTelephoneClient())) {
                throw new ResourceNotFoundException("Aucune demande ne correspond à ces informations.");
            }
            return resumeCommande(c, false);
        }
        if (ref.toUpperCase().startsWith("INS-")) {
            Inscription i = inscriptions.findByReference(ref);
            if (!tel.equals(i.getTelephone())) {
                throw new ResourceNotFoundException("Aucune demande ne correspond à ces informations.");
            }
            return resumeInscription(i, false);
        }
        throw new ResourceNotFoundException("Aucune demande ne correspond à ces informations.");
    }

    @GetMapping("/commande/{reference}")
    public Map<String, Object> commande(@PathVariable String reference, @RequestParam String jeton) {
        Commande c = commandes.findByReference(reference);
        if (!jetonValide(c.getJetonSuivi(), jeton)) {
            throw new ResourceNotFoundException("Lien de suivi invalide ou expiré.");
        }
        return resumeCommande(c, true);
    }

    @GetMapping("/inscription/{reference}")
    public Map<String, Object> inscription(@PathVariable String reference, @RequestParam String jeton) {
        Inscription i = inscriptions.findByReference(reference);
        if (!jetonValide(i.getJetonSuivi(), jeton)) {
            throw new ResourceNotFoundException("Lien de suivi invalide ou expiré.");
        }
        return resumeInscription(i, true);
    }

    private static Map<String, Object> resumeCommande(Commande c, boolean complet) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("type", "COMMANDE");
        m.put("reference", c.getReference());
        m.put("statut", c.getStatut().name());
        m.put("date", c.getCreatedAt());
        m.put("beneficiaire", complet ? c.getNomComplet() : masquer(c.getNomComplet()));
        m.put("localite", complet ? c.getLocalite() : null);
        m.put("totalEstime", c.getTotalEstime());
        m.put("lignes", c.getLignes().stream().map(l -> {
            Map<String, Object> ligne = new LinkedHashMap<>();
            ligne.put("produit", l.getNomProduitSnapshot());
            ligne.put("quantite", l.getQuantite());
            ligne.put("sousTotal", l.getSousTotal());
            return ligne;
        }).toList());
        m.put("modalites", "Aucun paiement en ligne : les modalités sont communiquées par Madipafarm après confirmation.");
        return m;
    }

    private static Map<String, Object> resumeInscription(Inscription i, boolean complet) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("type", "INSCRIPTION");
        m.put("reference", i.getReference());
        m.put("statut", i.getStatut().name());
        m.put("date", i.getCreatedAt());
        m.put("beneficiaire", complet ? i.getNomComplet() : masquer(i.getNomComplet()));
        m.put("formation", i.getFormation().getTitre());
        m.put("modeFormation", i.getFormation().getModeFormation());
        m.put("lieu", complet ? i.getFormation().getLieu() : null);
        m.put("dateDebut", i.getFormation().getDateDebut());
        m.put("dateFin", i.getFormation().getDateFin());
        m.put("modalites", "Aucun paiement en ligne : les modalités sont communiquées par Madipafarm après confirmation.");
        return m;
    }

    private static String masquer(String nom) {
        if (nom == null || nom.isBlank()) return "Client Madipafarm";
        String[] parties = nom.trim().split("\\s+");
        String prenom = parties[0];
        String initiale = parties.length > 1 ? " " + parties[parties.length - 1].charAt(0) + "." : "";
        return prenom + initiale;
    }

    private static boolean jetonValide(String attendu, String fourni) {
        if (attendu == null || attendu.isBlank() || fourni == null || fourni.isBlank()) return false;
        return MessageDigest.isEqual(attendu.getBytes(StandardCharsets.UTF_8),
                fourni.trim().getBytes(StandardCharsets.UTF_8));
    }
}
