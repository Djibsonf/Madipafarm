package com.namoragroup.model;

import com.namoragroup.model.enums.EspeceAnimal;
import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "mortalites")
public class Mortalite extends AbstractEntity {

    private Long animalId;

    private String lot;

    @Enumerated(EnumType.STRING)
    private EspeceAnimal espece;

    private Integer nombre = 1;

    @Column(nullable = false)
    private LocalDate dateDeces;

    private String causePresumee;

    @Column(columnDefinition = "TEXT")
    private String observations;

    private String documentUrl;

    public Long getAnimalId() { return animalId; }
    public void setAnimalId(Long animalId) { this.animalId = animalId; }
    public String getLot() { return lot; }
    public void setLot(String lot) { this.lot = lot; }
    public EspeceAnimal getEspece() { return espece; }
    public void setEspece(EspeceAnimal espece) { this.espece = espece; }
    public Integer getNombre() { return nombre; }
    public void setNombre(Integer nombre) { this.nombre = nombre; }
    public LocalDate getDateDeces() { return dateDeces; }
    public void setDateDeces(LocalDate dateDeces) { this.dateDeces = dateDeces; }
    public String getCausePresumee() { return causePresumee; }
    public void setCausePresumee(String causePresumee) { this.causePresumee = causePresumee; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public String getDocumentUrl() { return documentUrl; }
    public void setDocumentUrl(String documentUrl) { this.documentUrl = documentUrl; }
}
