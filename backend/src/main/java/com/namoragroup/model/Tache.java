package com.namoragroup.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.namoragroup.model.enums.PrioriteTache;
import com.namoragroup.model.enums.StatutTache;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "taches")
public class Tache extends AbstractEntity {

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Long employeId;

    private LocalDate dateDebut;

    private LocalDate dateLimite;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrioriteTache priorite = PrioriteTache.MOYENNE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutTache statut = StatutTache.A_FAIRE;

    private Integer avancement = 0;

    @Column(columnDefinition = "TEXT")
    private String observations;

    private String validePar;

    private LocalDateTime dateValidation;

    @Transient
    @JsonProperty("enRetard")
    public boolean isEnRetard() {
        return statut != StatutTache.TERMINEE && dateLimite != null && dateLimite.isBefore(LocalDate.now());
    }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Long getEmployeId() { return employeId; }
    public void setEmployeId(Long employeId) { this.employeId = employeId; }
    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }
    public LocalDate getDateLimite() { return dateLimite; }
    public void setDateLimite(LocalDate dateLimite) { this.dateLimite = dateLimite; }
    public PrioriteTache getPriorite() { return priorite; }
    public void setPriorite(PrioriteTache priorite) { this.priorite = priorite; }
    public StatutTache getStatut() { return statut; }
    public void setStatut(StatutTache statut) { this.statut = statut; }
    public Integer getAvancement() { return avancement; }
    public void setAvancement(Integer avancement) { this.avancement = avancement; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public String getValidePar() { return validePar; }
    public void setValidePar(String validePar) { this.validePar = validePar; }
    public LocalDateTime getDateValidation() { return dateValidation; }
    public void setDateValidation(LocalDateTime dateValidation) { this.dateValidation = dateValidation; }
}
