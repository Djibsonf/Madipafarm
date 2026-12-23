package com.namoragroup.model;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.persistence.*;

@Entity
@Table(name = "temoignages")
public class Temoignage extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    private String role;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String texte;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatPublication statut = EtatPublication.PUBLIE;

    private int ordreAffichage = 0;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getTexte() { return texte; }
    public void setTexte(String texte) { this.texte = texte; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public EtatPublication getStatut() { return statut; }
    public void setStatut(EtatPublication statut) { this.statut = statut; }
    public int getOrdreAffichage() { return ordreAffichage; }
    public void setOrdreAffichage(int ordreAffichage) { this.ordreAffichage = ordreAffichage; }
}
