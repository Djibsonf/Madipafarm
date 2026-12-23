package com.namoragroup.model;

import com.namoragroup.model.enums.TypeEvenementSanitaire;
import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "evenements_sanitaires")
public class EvenementSanitaire extends AbstractEntity {

    private Long animalId;

    private String lot;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeEvenementSanitaire type;

    private String maladie;

    @Column(columnDefinition = "TEXT")
    private String symptomes;

    @Column(nullable = false)
    private LocalDate dateEvenement;

    private String medicament;

    private String dose;

    private String veterinaire;

    /** Date du prochain rappel (vaccination ou renouvellement de traitement). */
    private LocalDate dateRappel;

    @Column(columnDefinition = "TEXT")
    private String observations;

    private String documentUrl;

    /** Indique qu'une maladie déclarée est guérie ou clôturée. */
    private boolean resolu = false;

    public Long getAnimalId() { return animalId; }
    public void setAnimalId(Long animalId) { this.animalId = animalId; }
    public String getLot() { return lot; }
    public void setLot(String lot) { this.lot = lot; }
    public TypeEvenementSanitaire getType() { return type; }
    public void setType(TypeEvenementSanitaire type) { this.type = type; }
    public String getMaladie() { return maladie; }
    public void setMaladie(String maladie) { this.maladie = maladie; }
    public String getSymptomes() { return symptomes; }
    public void setSymptomes(String symptomes) { this.symptomes = symptomes; }
    public LocalDate getDateEvenement() { return dateEvenement; }
    public void setDateEvenement(LocalDate dateEvenement) { this.dateEvenement = dateEvenement; }
    public String getMedicament() { return medicament; }
    public void setMedicament(String medicament) { this.medicament = medicament; }
    public String getDose() { return dose; }
    public void setDose(String dose) { this.dose = dose; }
    public String getVeterinaire() { return veterinaire; }
    public void setVeterinaire(String veterinaire) { this.veterinaire = veterinaire; }
    public LocalDate getDateRappel() { return dateRappel; }
    public void setDateRappel(LocalDate dateRappel) { this.dateRappel = dateRappel; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public String getDocumentUrl() { return documentUrl; }
    public void setDocumentUrl(String documentUrl) { this.documentUrl = documentUrl; }
    public boolean isResolu() { return resolu; }
    public void setResolu(boolean resolu) { this.resolu = resolu; }
}
