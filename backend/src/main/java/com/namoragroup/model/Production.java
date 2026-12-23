package com.namoragroup.model;

import com.namoragroup.model.enums.TypeProduction;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "productions")
public class Production extends AbstractEntity {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeProduction type;

    @Column(nullable = false)
    private LocalDate dateProduction;

    @Column(nullable = false)
    private BigDecimal quantite;

    private String unite;

    /** Activité, espèce ou groupe concerné. */
    private String activite;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public TypeProduction getType() { return type; }
    public void setType(TypeProduction type) { this.type = type; }
    public LocalDate getDateProduction() { return dateProduction; }
    public void setDateProduction(LocalDate dateProduction) { this.dateProduction = dateProduction; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public String getActivite() { return activite; }
    public void setActivite(String activite) { this.activite = activite; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
