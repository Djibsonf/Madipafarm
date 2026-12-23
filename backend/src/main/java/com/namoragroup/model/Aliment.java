package com.namoragroup.model;

import com.namoragroup.model.enums.TypeAliment;
import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "aliments")
public class Aliment extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeAliment type;

    private String unite = "kg";

    private BigDecimal quantiteStock = BigDecimal.ZERO;

    private BigDecimal seuilAlerte = BigDecimal.ZERO;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public TypeAliment getType() { return type; }
    public void setType(TypeAliment type) { this.type = type; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public BigDecimal getQuantiteStock() { return quantiteStock; }
    public void setQuantiteStock(BigDecimal quantiteStock) { this.quantiteStock = quantiteStock; }
    public BigDecimal getSeuilAlerte() { return seuilAlerte; }
    public void setSeuilAlerte(BigDecimal seuilAlerte) { this.seuilAlerte = seuilAlerte; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
