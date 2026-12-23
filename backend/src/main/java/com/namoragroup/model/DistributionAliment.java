package com.namoragroup.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "distributions_aliments")
public class DistributionAliment extends AbstractEntity {

    @Column(nullable = false)
    private Long alimentId;

    @Column(nullable = false)
    private LocalDate dateDistribution;

    @Column(nullable = false)
    private BigDecimal quantite;

    /** Animal, lot, espèce ou ration concernée. */
    private String cible;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getAlimentId() { return alimentId; }
    public void setAlimentId(Long alimentId) { this.alimentId = alimentId; }
    public LocalDate getDateDistribution() { return dateDistribution; }
    public void setDateDistribution(LocalDate dateDistribution) { this.dateDistribution = dateDistribution; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public String getCible() { return cible; }
    public void setCible(String cible) { this.cible = cible; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
