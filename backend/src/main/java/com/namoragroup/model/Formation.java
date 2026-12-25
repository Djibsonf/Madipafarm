package com.namoragroup.model;

import com.namoragroup.model.enums.ModeFormation;
import com.namoragroup.model.enums.StatutFormation;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "formations")
public class Formation extends AbstractEntity {

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String objectifs;

    @Column(columnDefinition = "TEXT")
    private String programme;

    private String imageCouverture;
    private String duree;
    private Integer nombreJours;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private String lieu;

    @Enumerated(EnumType.STRING)
    private ModeFormation modeFormation = ModeFormation.PRESENTIEL;

    private BigDecimal prix;

    @Column(nullable = false)
    private int placesMax = 20;

    private LocalDate dateLimiteInscription;

    @Column(columnDefinition = "TEXT")
    private String conditionsParticipation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutFormation statut = StatutFormation.BROUILLON;

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getObjectifs() { return objectifs; }
    public void setObjectifs(String objectifs) { this.objectifs = objectifs; }
    public String getProgramme() { return programme; }
    public void setProgramme(String programme) { this.programme = programme; }
    public String getImageCouverture() { return imageCouverture; }
    public void setImageCouverture(String imageCouverture) { this.imageCouverture = imageCouverture; }
    public String getDuree() { return duree; }
    public void setDuree(String duree) { this.duree = duree; }
    public Integer getNombreJours() { return nombreJours; }
    public void setNombreJours(Integer nombreJours) { this.nombreJours = nombreJours; }
    public ModeFormation getModeFormation() { return modeFormation; }
    public void setModeFormation(ModeFormation modeFormation) { this.modeFormation = modeFormation; }
    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }
    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }
    public String getLieu() { return lieu; }
    public void setLieu(String lieu) { this.lieu = lieu; }
    public BigDecimal getPrix() { return prix; }
    public void setPrix(BigDecimal prix) { this.prix = prix; }
    public int getPlacesMax() { return placesMax; }
    public void setPlacesMax(int placesMax) { this.placesMax = placesMax; }
    public LocalDate getDateLimiteInscription() { return dateLimiteInscription; }
    public void setDateLimiteInscription(LocalDate dateLimiteInscription) { this.dateLimiteInscription = dateLimiteInscription; }
    public String getConditionsParticipation() { return conditionsParticipation; }
    public void setConditionsParticipation(String v) { this.conditionsParticipation = v; }
    public StatutFormation getStatut() { return statut; }
    public void setStatut(StatutFormation statut) { this.statut = statut; }
}
