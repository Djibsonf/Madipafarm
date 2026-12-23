package com.namoragroup.model;

import jakarta.persistence.*;

@Entity
@Table(name = "fournisseurs")
public class Fournisseur extends AbstractEntity {

    @Column(nullable = false)
    private String raisonSociale;

    private String nomContact;

    private String telephone;

    private String adresse;

    private String typeProduits;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public String getRaisonSociale() { return raisonSociale; }
    public void setRaisonSociale(String raisonSociale) { this.raisonSociale = raisonSociale; }
    public String getNomContact() { return nomContact; }
    public void setNomContact(String nomContact) { this.nomContact = nomContact; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
    public String getTypeProduits() { return typeProduits; }
    public void setTypeProduits(String typeProduits) { this.typeProduits = typeProduits; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
