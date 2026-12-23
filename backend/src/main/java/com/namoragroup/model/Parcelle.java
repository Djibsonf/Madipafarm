package com.namoragroup.model;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "parcelles")
public class Parcelle extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    private BigDecimal superficie;

    private String localisation;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public BigDecimal getSuperficie() { return superficie; }
    public void setSuperficie(BigDecimal superficie) { this.superficie = superficie; }
    public String getLocalisation() { return localisation; }
    public void setLocalisation(String localisation) { this.localisation = localisation; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
