package com.namoragroup.model;

import com.namoragroup.model.enums.StatutGestation;
import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "gestations")
public class Gestation extends AbstractEntity {

    @Column(nullable = false)
    private Long femelleId;

    private Long maleId;

    private Long accouplementId;

    @Column(nullable = false)
    private LocalDate dateDebut;

    private LocalDate dateMiseBasPrevue;

    private LocalDate dateMiseBasReelle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutGestation statut = StatutGestation.EN_COURS;

    @Column(columnDefinition = "TEXT")
    private String difficultes;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getFemelleId() { return femelleId; }
    public void setFemelleId(Long femelleId) { this.femelleId = femelleId; }
    public Long getMaleId() { return maleId; }
    public void setMaleId(Long maleId) { this.maleId = maleId; }
    public Long getAccouplementId() { return accouplementId; }
    public void setAccouplementId(Long accouplementId) { this.accouplementId = accouplementId; }
    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }
    public LocalDate getDateMiseBasPrevue() { return dateMiseBasPrevue; }
    public void setDateMiseBasPrevue(LocalDate dateMiseBasPrevue) { this.dateMiseBasPrevue = dateMiseBasPrevue; }
    public LocalDate getDateMiseBasReelle() { return dateMiseBasReelle; }
    public void setDateMiseBasReelle(LocalDate dateMiseBasReelle) { this.dateMiseBasReelle = dateMiseBasReelle; }
    public StatutGestation getStatut() { return statut; }
    public void setStatut(StatutGestation statut) { this.statut = statut; }
    public String getDifficultes() { return difficultes; }
    public void setDifficultes(String difficultes) { this.difficultes = difficultes; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
