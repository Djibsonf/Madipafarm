package com.namoragroup.model;

import com.namoragroup.model.enums.StatutCulture;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "cultures")
public class Culture extends AbstractEntity {

    @Column(nullable = false)
    private Long parcelleId;

    @Column(nullable = false)
    private String nom;

    private String typeCulture;

    private LocalDate dateSemis;

    private LocalDate datePlantation;

    private LocalDate dateRecoltePrevue;

    private LocalDate dateRecolteReelle;

    private BigDecimal quantiteRecoltee;

    private String unite;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutCulture statut = StatutCulture.EN_COURS;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getParcelleId() { return parcelleId; }
    public void setParcelleId(Long parcelleId) { this.parcelleId = parcelleId; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getTypeCulture() { return typeCulture; }
    public void setTypeCulture(String typeCulture) { this.typeCulture = typeCulture; }
    public LocalDate getDateSemis() { return dateSemis; }
    public void setDateSemis(LocalDate dateSemis) { this.dateSemis = dateSemis; }
    public LocalDate getDatePlantation() { return datePlantation; }
    public void setDatePlantation(LocalDate datePlantation) { this.datePlantation = datePlantation; }
    public LocalDate getDateRecoltePrevue() { return dateRecoltePrevue; }
    public void setDateRecoltePrevue(LocalDate dateRecoltePrevue) { this.dateRecoltePrevue = dateRecoltePrevue; }
    public LocalDate getDateRecolteReelle() { return dateRecolteReelle; }
    public void setDateRecolteReelle(LocalDate dateRecolteReelle) { this.dateRecolteReelle = dateRecolteReelle; }
    public BigDecimal getQuantiteRecoltee() { return quantiteRecoltee; }
    public void setQuantiteRecoltee(BigDecimal quantiteRecoltee) { this.quantiteRecoltee = quantiteRecoltee; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public StatutCulture getStatut() { return statut; }
    public void setStatut(StatutCulture statut) { this.statut = statut; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
