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

    public static final String MOT_DE_PASSE_DEFAUT = "Passer@123";

    private final UtilisateurRepository repository;
    private final PasswordEncoder encoder;
    private final AuditService audit;
    private final MailService mail;

    public UtilisateurService(UtilisateurRepository repository, PasswordEncoder encoder, AuditService audit,
                              MailService mail) {
        this.repository = repository;
        this.encoder = encoder;
        this.audit = audit;
        this.mail = mail;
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
        String mdp = (password == null || password.isBlank()) ? MOT_DE_PASSE_DEFAUT : password;
        u.setPasswordHash(encoder.encode(mdp));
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
        if (role != null) {
            if (role == RoleName.CLIENT && u.getRole() != RoleName.CLIENT) {
                throw new BusinessException("Seuls les rôles Responsable et Administrateur peuvent être attribués.",
                        org.springframework.http.HttpStatus.BAD_REQUEST);
            }
            u.setRole(role);
        }
        if (actif != null) u.setActif(actif);
        Utilisateur saved = repository.save(u);
        audit.record("MODIFICATION", "Utilisateur", id, saved.getEmail());
        return saved;
    }

    @Transactional
    public Utilisateur archiver(Long id, boolean actif) {
        Utilisateur u = findById(id);
        if (!actif && u.getRole() == RoleName.ADMINISTRATEUR
                && repository.countByRoleAndActifTrue(RoleName.ADMINISTRATEUR) <= 1) {
            throw new BusinessException("Impossible d'archiver le dernier administrateur actif.",
                    org.springframework.http.HttpStatus.BAD_REQUEST);
        }
        u.setActif(actif);
        if (!actif) {
            u.setCodeVerification(null);
            u.setCodeVerificationExpire(null);
            u.setCodeReset(null);
            u.setCodeResetExpire(null);
        }
        Utilisateur saved = repository.save(u);
        audit.record(actif ? "DESARCHIVAGE" : "ARCHIVAGE", "Utilisateur", id, u.getEmail());
        return saved;
    }

    /** Réinitialise le mot de passe à la valeur par défaut et prévient l'utilisateur par e-mail. */
    @Transactional
    public Utilisateur reinitialiserMotDePasse(Long id) {
        Utilisateur u = findById(id);
        u.setPasswordHash(encoder.encode(MOT_DE_PASSE_DEFAUT));
        u.setCodeReset(null);
        u.setCodeResetExpire(null);
        Utilisateur saved = repository.save(u);
        mail.motDePasseReinitialise(saved.getEmail(), saved.getNom(), MOT_DE_PASSE_DEFAUT);
        audit.record("REINITIALISATION_MOT_DE_PASSE", "Utilisateur", id, saved.getEmail());
        return saved;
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
