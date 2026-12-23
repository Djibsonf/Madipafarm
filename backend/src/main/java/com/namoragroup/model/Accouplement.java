package com.namoragroup.model;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "accouplements")
public class Accouplement extends AbstractEntity {

    @Column(nullable = false)
    private Long maleId;

    @Column(nullable = false)
    private Long femelleId;

    @Column(nullable = false)
    private LocalDate dateSaillie;

    @Column(columnDefinition = "TEXT")
    private String difficultes;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getMaleId() { return maleId; }
    public void setMaleId(Long maleId) { this.maleId = maleId; }
    public Long getFemelleId() { return femelleId; }
    public void setFemelleId(Long femelleId) { this.femelleId = femelleId; }
    public LocalDate getDateSaillie() { return dateSaillie; }
    public void setDateSaillie(LocalDate dateSaillie) { this.dateSaillie = dateSaillie; }
    public String getDifficultes() { return difficultes; }
    public void setDifficultes(String difficultes) { this.difficultes = difficultes; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
