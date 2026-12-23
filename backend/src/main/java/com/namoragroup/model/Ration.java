package com.namoragroup.model;

import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "rations")
public class Ration extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    /** Espèce ou groupe ciblé (ex. BOVIN, lot volaille A…). */
    private String cible;

    private Long alimentId;

    private BigDecimal quantite;

    private String unite = "kg";

    @Column(columnDefinition = "TEXT")
    private String observations;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getCible() { return cible; }
    public void setCible(String cible) { this.cible = cible; }
    public Long getAlimentId() { return alimentId; }
    public void setAlimentId(Long alimentId) { this.alimentId = alimentId; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
