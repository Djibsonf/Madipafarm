package com.namoragroup.model;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "produits")
public class Produit extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private String categorie;

    private BigDecimal prix;

    @Column(nullable = false)
    private boolean disponible = true;

    @Column(nullable = false)
    private boolean enVedette = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatPublication statut = EtatPublication.PUBLIE;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "produit_images", joinColumns = @JoinColumn(name = "produit_id"))
    @Column(name = "image_url")
    private List<String> images = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String informationsComplementaires;

    private Integer ordreAffichage = 0;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategorie() { return categorie; }
    public void setCategorie(String categorie) { this.categorie = categorie; }
    public BigDecimal getPrix() { return prix; }
    public void setPrix(BigDecimal prix) { this.prix = prix; }
    public boolean isDisponible() { return disponible; }
    public void setDisponible(boolean disponible) { this.disponible = disponible; }
    public boolean isEnVedette() { return enVedette; }
    public void setEnVedette(boolean enVedette) { this.enVedette = enVedette; }
    public EtatPublication getStatut() { return statut; }
    public void setStatut(EtatPublication statut) { this.statut = statut; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
    public String getInformationsComplementaires() { return informationsComplementaires; }
    public void setInformationsComplementaires(String v) { this.informationsComplementaires = v; }
    public Integer getOrdreAffichage() { return ordreAffichage; }
    public void setOrdreAffichage(Integer ordreAffichage) { this.ordreAffichage = ordreAffichage; }
}
