package com.namoragroup.controller;

import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.RoleName;
import com.namoragroup.service.UtilisateurService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/utilisateurs")
public class UtilisateurController {

    private final UtilisateurService service;

    public UtilisateurController(UtilisateurService service) {
        this.service = service;
    }

    @GetMapping
    public List<Map<String, Object>> lister() {
        return service.findAll().stream().map(service::sansMotDePasse).toList();
    }

    @GetMapping("/{id}")
    public Map<String, Object> un(@PathVariable Long id) {
        return service.sansMotDePasse(service.findById(id));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> creer(@RequestBody Map<String, String> body) {
        Utilisateur u = service.creer(body.get("nom"), body.get("prenom"), body.get("email"),
                body.get("telephone"), body.get("password"),
                body.get("role") == null ? null : RoleName.valueOf(body.get("role")));
        return ResponseEntity.status(HttpStatus.CREATED).body(service.sansMotDePasse(u));
    }

    @PutMapping("/{id}")
    public Map<String, Object> modifier(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        RoleName role = body.get("role") == null ? null : RoleName.valueOf(body.get("role").toString());
        Boolean actif = body.get("actif") == null ? null : Boolean.valueOf(body.get("actif").toString());
        Utilisateur u = service.modifier(id, (String) body.get("nom"), (String) body.get("prenom"),
                (String) body.get("telephone"), role, actif);
        return service.sansMotDePasse(u);
    }

    @PatchMapping("/{id}/mot-de-passe")
    public Map<String, Object> reinitialiser(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.sansMotDePasse(service.reinitialiserMotDePasse(id, body.get("password")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
