package com.namoragroup.model;

import jakarta.persistence.*;

@Entity
@Table(name = "messages_contact")
public class MessageContact extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String telephone;

    private String email;

    @Column(nullable = false, columnDefinition = "MEDIUMTEXT")
    private String message;

    @Column(nullable = false)
    private boolean traite = false;

    @Column(nullable = false)
    private boolean archive = false;

    @Column(columnDefinition = "TEXT")
    private String observationsInternes;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public boolean isTraite() { return traite; }
    public void setTraite(boolean traite) { this.traite = traite; }
    public boolean isArchive() { return archive; }
    public void setArchive(boolean archive) { this.archive = archive; }
    public String getObservationsInternes() { return observationsInternes; }
    public void setObservationsInternes(String v) { this.observationsInternes = v; }
}
