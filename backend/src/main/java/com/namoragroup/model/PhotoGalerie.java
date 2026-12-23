package com.namoragroup.model;

import com.namoragroup.model.enums.CategorieGalerie;
import com.namoragroup.model.enums.EtatPublication;
import jakarta.persistence.*;

@Entity
@Table(name = "galerie_photos")
public class PhotoGalerie extends AbstractEntity {

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CategorieGalerie categorie = CategorieGalerie.ELEVAGE;

    @Column(nullable = false)
    private String url;

    private String miniatureUrl;

    @Column(nullable = false)
    private int ordreAffichage = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatPublication statut = EtatPublication.BROUILLON;

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public CategorieGalerie getCategorie() { return categorie; }
    public void setCategorie(CategorieGalerie categorie) { this.categorie = categorie; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getMiniatureUrl() { return miniatureUrl; }
    public void setMiniatureUrl(String miniatureUrl) { this.miniatureUrl = miniatureUrl; }
    public int getOrdreAffichage() { return ordreAffichage; }
    public void setOrdreAffichage(int ordreAffichage) { this.ordreAffichage = ordreAffichage; }
    public EtatPublication getStatut() { return statut; }
    public void setStatut(EtatPublication statut) { this.statut = statut; }
}
