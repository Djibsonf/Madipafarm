package com.namoragroup.model;

import com.namoragroup.model.enums.OrigineClient;
import jakarta.persistence.*;

@Entity
@Table(name = "clients")
public class Client extends AbstractEntity {

    @Column(nullable = false)
    private String nom;
    private String prenom;

    @Column(nullable = false, unique = true)
    private String telephone;

    private String email;
    private String localite;
    private String adresse;

    @Column(columnDefinition = "TEXT")
    private String observations;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private OrigineClient origine = OrigineClient.SITE_WEB;

    @Column(nullable = false)
    private boolean actif = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utilisateur_id")
    private Utilisateur utilisateur;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getNomComplet() { return java.util.stream.Stream.of(prenom, nom)
            .filter(s -> s != null && !s.isBlank()).collect(java.util.stream.Collectors.joining(" ")); }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getLocalite() { return localite; }
    public void setLocalite(String localite) { this.localite = localite; }
    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public OrigineClient getOrigine() { return origine; }
    public void setOrigine(OrigineClient origine) { this.origine = origine; }
    public boolean isActif() { return actif; }
    public void setActif(boolean actif) { this.actif = actif; }
    public Utilisateur getUtilisateur() { return utilisateur; }
    public void setUtilisateur(Utilisateur utilisateur) { this.utilisateur = utilisateur; }
}
