package com.namoragroup.model;

import com.namoragroup.model.enums.EspeceAnimal;
import com.namoragroup.model.enums.Sexe;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "naissances")
public class Naissance extends AbstractEntity {

    @Column(nullable = false)
    private LocalDate dateNaissance;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EspeceAnimal espece;

    @Enumerated(EnumType.STRING)
    private Sexe sexe;

    private Long mereId;

    private Long pereId;

    private BigDecimal poidsNaissance;

    private String etatSante;

    @Column(columnDefinition = "TEXT")
    private String observations;

    /** Animal créé automatiquement pour ce nouveau-né. */
    private Long animalId;

    public LocalDate getDateNaissance() { return dateNaissance; }
    public void setDateNaissance(LocalDate dateNaissance) { this.dateNaissance = dateNaissance; }
    public EspeceAnimal getEspece() { return espece; }
    public void setEspece(EspeceAnimal espece) { this.espece = espece; }
    public Sexe getSexe() { return sexe; }
    public void setSexe(Sexe sexe) { this.sexe = sexe; }
    public Long getMereId() { return mereId; }
    public void setMereId(Long mereId) { this.mereId = mereId; }
    public Long getPereId() { return pereId; }
    public void setPereId(Long pereId) { this.pereId = pereId; }
    public BigDecimal getPoidsNaissance() { return poidsNaissance; }
    public void setPoidsNaissance(BigDecimal poidsNaissance) { this.poidsNaissance = poidsNaissance; }
    public String getEtatSante() { return etatSante; }
    public void setEtatSante(String etatSante) { this.etatSante = etatSante; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public Long getAnimalId() { return animalId; }
    public void setAnimalId(Long animalId) { this.animalId = animalId; }
}
