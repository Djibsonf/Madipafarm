package com.namoragroup.model;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.persistence.*;

@Entity
@Table(name = "activites")
public class Activite extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String descriptionCourte;

    @Column(columnDefinition = "MEDIUMTEXT")
    private String descriptionDetaillee;

    @Column(columnDefinition = "TEXT")
    private String objectifs;

    @Column(columnDefinition = "TEXT")
    private String particularites;

    @Column(columnDefinition = "TEXT")
    private String informationsComplementaires;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatPublication statut = EtatPublication.PUBLIE;

    private int ordreAffichage = 0;

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescriptionCourte() { return descriptionCourte; }
    public void setDescriptionCourte(String v) { this.descriptionCourte = v; }
    public String getDescriptionDetaillee() { return descriptionDetaillee; }
    public void setDescriptionDetaillee(String v) { this.descriptionDetaillee = v; }
    public String getObjectifs() { return objectifs; }
    public void setObjectifs(String objectifs) { this.objectifs = objectifs; }
    public String getParticularites() { return particularites; }
    public void setParticularites(String particularites) { this.particularites = particularites; }
    public String getInformationsComplementaires() { return informationsComplementaires; }
    public void setInformationsComplementaires(String v) { this.informationsComplementaires = v; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public EtatPublication getStatut() { return statut; }
    public void setStatut(EtatPublication statut) { this.statut = statut; }
    public int getOrdreAffichage() { return ordreAffichage; }
    public void setOrdreAffichage(int ordreAffichage) { this.ordreAffichage = ordreAffichage; }
}
