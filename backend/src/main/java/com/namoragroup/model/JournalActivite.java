package com.namoragroup.model;

import jakarta.persistence.*;

@Entity
@Table(name = "journal_activite")
public class JournalActivite extends AbstractEntity {

    @Column(nullable = false)
    private String acteur;

    @Column(nullable = false)
    private String action;

    @Column(nullable = false)
    private String entite;

    private String entiteId;

    @Column(columnDefinition = "TEXT")
    private String details;

    private String adresseIp;

    public String getActeur() { return acteur; }
    public void setActeur(String acteur) { this.acteur = acteur; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public String getEntite() { return entite; }
    public void setEntite(String entite) { this.entite = entite; }
    public String getEntiteId() { return entiteId; }
    public void setEntiteId(String entiteId) { this.entiteId = entiteId; }
    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
    public String getAdresseIp() { return adresseIp; }
    public void setAdresseIp(String adresseIp) { this.adresseIp = adresseIp; }
}
