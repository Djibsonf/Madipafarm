package com.namoragroup.model;

import com.namoragroup.model.enums.EspeceAnimal;
import com.namoragroup.model.enums.EtatAnimal;
import com.namoragroup.model.enums.ModeAcquisition;
import com.namoragroup.model.enums.Sexe;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "animaux")
public class Animal extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String identifiant;

    private String nom;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EspeceAnimal espece;

    private String race;

    @Enumerated(EnumType.STRING)
    private Sexe sexe;

    private LocalDate dateNaissance;

    /** Âge estimé en mois lorsque la date de naissance est inconnue. */
    private Integer ageEstimeMois;

    private BigDecimal poids;

    private String couleur;

    @Column(columnDefinition = "TEXT")
    private String caracteristiques;

    private String photoUrl;

    private LocalDate dateAcquisition;

    @Enumerated(EnumType.STRING)
    private ModeAcquisition modeAcquisition;

    private String origine;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatAnimal etat = EtatAnimal.VIVANT;

    @Column(columnDefinition = "TEXT")
    private String observations;

    /** Lot pour la gestion collective des volailles. */
    private String lot;

    private boolean estGroupe = false;

    /** Nombre de têtes pour un lot ou un groupe (1 pour un animal individuel). */
    private Integer effectif = 1;

    private Long mereId;

    private Long pereId;

    private LocalDate dateDeces;

    public String getIdentifiant() { return identifiant; }
    public void setIdentifiant(String identifiant) { this.identifiant = identifiant; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public EspeceAnimal getEspece() { return espece; }
    public void setEspece(EspeceAnimal espece) { this.espece = espece; }
    public String getRace() { return race; }
    public void setRace(String race) { this.race = race; }
    public Sexe getSexe() { return sexe; }
    public void setSexe(Sexe sexe) { this.sexe = sexe; }
    public LocalDate getDateNaissance() { return dateNaissance; }
    public void setDateNaissance(LocalDate dateNaissance) { this.dateNaissance = dateNaissance; }
    public Integer getAgeEstimeMois() { return ageEstimeMois; }
    public void setAgeEstimeMois(Integer ageEstimeMois) { this.ageEstimeMois = ageEstimeMois; }
    public BigDecimal getPoids() { return poids; }
    public void setPoids(BigDecimal poids) { this.poids = poids; }
    public String getCouleur() { return couleur; }
    public void setCouleur(String couleur) { this.couleur = couleur; }
    public String getCaracteristiques() { return caracteristiques; }
    public void setCaracteristiques(String caracteristiques) { this.caracteristiques = caracteristiques; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
    public LocalDate getDateAcquisition() { return dateAcquisition; }
    public void setDateAcquisition(LocalDate dateAcquisition) { this.dateAcquisition = dateAcquisition; }
    public ModeAcquisition getModeAcquisition() { return modeAcquisition; }
    public void setModeAcquisition(ModeAcquisition modeAcquisition) { this.modeAcquisition = modeAcquisition; }
    public String getOrigine() { return origine; }
    public void setOrigine(String origine) { this.origine = origine; }
    public EtatAnimal getEtat() { return etat; }
    public void setEtat(EtatAnimal etat) { this.etat = etat; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public String getLot() { return lot; }
    public void setLot(String lot) { this.lot = lot; }
    public boolean isEstGroupe() { return estGroupe; }
    public void setEstGroupe(boolean estGroupe) { this.estGroupe = estGroupe; }
    public Integer getEffectif() { return effectif; }
    public void setEffectif(Integer effectif) { this.effectif = effectif; }
    public Long getMereId() { return mereId; }
    public void setMereId(Long mereId) { this.mereId = mereId; }
    public Long getPereId() { return pereId; }
    public void setPereId(Long pereId) { this.pereId = pereId; }
    public LocalDate getDateDeces() { return dateDeces; }
    public void setDateDeces(LocalDate dateDeces) { this.dateDeces = dateDeces; }
}
