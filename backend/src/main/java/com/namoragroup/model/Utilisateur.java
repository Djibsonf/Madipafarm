package com.namoragroup.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.namoragroup.model.enums.RoleName;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "utilisateurs")
public class Utilisateur extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    private String prenom;

    @Column(nullable = false, unique = true)
    private String email;

    private String telephone;

    @JsonIgnore
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoleName role = RoleName.CLIENT;

    @Column(nullable = false)
    private boolean actif = true;

    @JsonIgnore
    @Column(name = "derniere_connexion")
    private LocalDateTime derniereConnexion;

    @JsonIgnore
    @Column(name = "code_verification")
    private String codeVerification;

    @JsonIgnore
    @Column(name = "code_verification_expire")
    private LocalDateTime codeVerificationExpire;

    @JsonIgnore
    @Column(name = "code_reset")
    private String codeReset;

    @JsonIgnore
    @Column(name = "code_reset_expire")
    private LocalDateTime codeResetExpire;

    /** Fonction de l'employé au sein de l'exploitation (ex. chef d'équipe, vétérinaire). */
    private String fonction;

    /** Affectation de l'employé (ex. élevage bovin, cultures, pisciculture). */
    private String affectation;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public RoleName getRole() { return role; }
    public void setRole(RoleName role) { this.role = role; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
    public LocalDateTime getDerniereConnexion() { return derniereConnexion; }
    public void setDerniereConnexion(LocalDateTime derniereConnexion) { this.derniereConnexion = derniereConnexion; }
    public String getCodeVerification() { return codeVerification; }
    public void setCodeVerification(String v) { this.codeVerification = v; }
    public LocalDateTime getCodeVerificationExpire() { return codeVerificationExpire; }
    public void setCodeVerificationExpire(LocalDateTime v) { this.codeVerificationExpire = v; }
    public String getCodeReset() { return codeReset; }
    public void setCodeReset(String v) { this.codeReset = v; }
    public LocalDateTime getCodeResetExpire() { return codeResetExpire; }
    public void setCodeResetExpire(LocalDateTime v) { this.codeResetExpire = v; }
    public String getFonction() { return fonction; }
    public void setFonction(String fonction) { this.fonction = fonction; }
    public String getAffectation() { return affectation; }
    public void setAffectation(String affectation) { this.affectation = affectation; }
}
