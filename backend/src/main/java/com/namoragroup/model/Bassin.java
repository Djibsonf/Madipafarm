package com.namoragroup.model;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "bassins")
public class Bassin extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    private String especePrincipale;

    private BigDecimal superficie;

    private BigDecimal profondeur;

    private Integer capacite;

    private String localisation;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getEspecePrincipale() { return especePrincipale; }
    public void setEspecePrincipale(String especePrincipale) { this.especePrincipale = especePrincipale; }
    public BigDecimal getSuperficie() { return superficie; }
    public void setSuperficie(BigDecimal superficie) { this.superficie = superficie; }
    public BigDecimal getProfondeur() { return profondeur; }
    public void setProfondeur(BigDecimal profondeur) { this.profondeur = profondeur; }
    public Integer getCapacite() { return capacite; }
    public void setCapacite(Integer capacite) { this.capacite = capacite; }
    public String getLocalisation() { return localisation; }
    public void setLocalisation(String localisation) { this.localisation = localisation; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
