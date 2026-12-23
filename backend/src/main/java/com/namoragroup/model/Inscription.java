package com.namoragroup.model;

import com.namoragroup.model.enums.ModeInscription;
import com.namoragroup.model.enums.StatutInscription;
import jakarta.persistence.*;

@Entity
@Table(name = "inscriptions",
        uniqueConstraints = @UniqueConstraint(name = "uk_inscription_formation_tel",
                columnNames = {"formation_id", "telephone"}))
public class Inscription extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String reference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "formation_id", nullable = false)
    private Formation formation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private Client client;

    @Column(nullable = false)
    private String nom;
    @Column(nullable = false)
    private String telephone;
    private String email;
    private String localite;

    @Column(columnDefinition = "TEXT")
    private String informations;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ModeInscription mode = ModeInscription.SITE_WEB;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutInscription statut = StatutInscription.EN_ATTENTE;

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
    public Formation getFormation() { return formation; }
    public void setFormation(Formation formation) { this.formation = formation; }
    public Client getClient() { return client; }
    public void setClient(Client client) { this.client = client; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getLocalite() { return localite; }
    public void setLocalite(String localite) { this.localite = localite; }
    public String getInformations() { return informations; }
    public void setInformations(String informations) { this.informations = informations; }
    public ModeInscription getMode() { return mode; }
    public void setMode(ModeInscription mode) { this.mode = mode; }
    public StatutInscription getStatut() { return statut; }
    public void setStatut(StatutInscription statut) { this.statut = statut; }
}
