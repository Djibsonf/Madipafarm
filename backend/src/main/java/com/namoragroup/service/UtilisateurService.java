package com.namoragroup.service;

import com.namoragroup.exception.BusinessException;
import com.namoragroup.exception.ResourceNotFoundException;
import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.RoleName;
import com.namoragroup.repository.UtilisateurRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class UtilisateurService {

    private final UtilisateurRepository repository;
    private final PasswordEncoder encoder;
    private final AuditService audit;

    public UtilisateurService(UtilisateurRepository repository, PasswordEncoder encoder, AuditService audit) {
        this.repository = repository;
        this.encoder = encoder;
        this.audit = audit;
    }

    public List<Utilisateur> findAll() {
        return repository.findAll(org.springframework.data.domain.Sort.by(
                org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
    }

    public Utilisateur findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable."));
    }

    @Transactional
    public Utilisateur creer(String nom, String prenom, String email, String telephone,
                             String password, RoleName role) {
        String mail = email.trim().toLowerCase();
        if (repository.existsByEmail(mail)) {
            throw new BusinessException("Un compte existe déjà avec cet e-mail.");
        }
        Utilisateur u = new Utilisateur();
        u.setNom(nom);
        u.setPrenom(prenom);
        u.setEmail(mail);
        u.setTelephone(telephone);
        u.setPasswordHash(encoder.encode(password));
        u.setRole(role == null ? RoleName.RESPONSABLE : role);
        Utilisateur saved = repository.save(u);
        audit.record("CREATION", "Utilisateur", saved.getId(), saved.getEmail() + " (" + saved.getRole() + ")");
        return saved;
    }

    @Transactional
    public Utilisateur modifier(Long id, String nom, String prenom, String telephone, RoleName role, Boolean actif) {
        Utilisateur u = findById(id);
        if (nom != null) u.setNom(nom);
        if (prenom != null) u.setPrenom(prenom);
        if (telephone != null) u.setTelephone(telephone);
        if (role != null) u.setRole(role);
        if (actif != null) u.setActif(actif);
        Utilisateur saved = repository.save(u);
        audit.record("MODIFICATION", "Utilisateur", id, saved.getEmail());
        return saved;
    }

    @Transactional
    public Utilisateur reinitialiserMotDePasse(Long id, String nouveau) {
        Utilisateur u = findById(id);
        u.setPasswordHash(encoder.encode(nouveau));
        Utilisateur saved = repository.save(u);
        audit.record("REINITIALISATION", "Utilisateur", id, "Mot de passe réinitialisé");
        return saved;
    }

    @Transactional
    public void supprimer(Long id) {
        Utilisateur u = findById(id);
        repository.delete(u);
        audit.record("SUPPRESSION", "Utilisateur", id, u.getEmail());
    }

    public Map<String, Object> sansMotDePasse(Utilisateur u) {
        return Map.of(
                "id", u.getId(),
                "nom", u.getNom(),
                "prenom", u.getPrenom() == null ? "" : u.getPrenom(),
                "email", u.getEmail(),
                "telephone", u.getTelephone() == null ? "" : u.getTelephone(),
                "role", u.getRole(),
                "actif", u.isActif(),
                "derniereConnexion", u.getDerniereConnexion() == null ? "" : u.getDerniereConnexion());
    }
}
