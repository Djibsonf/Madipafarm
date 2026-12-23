package com.namoragroup.model;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "actualites")
public class Actualite extends AbstractEntity {

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "MEDIUMTEXT")
    private String description;

    private String categorie;
    private String imageUrl;

    @Column(nullable = false)
    private LocalDate datePublication = LocalDate.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatPublication statut = EtatPublication.PUBLIE;

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCategorie() { return categorie; }
    public void setCategorie(String categorie) { this.categorie = categorie; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public LocalDate getDatePublication() { return datePublication; }
    public void setDatePublication(LocalDate datePublication) { this.datePublication = datePublication; }
    public EtatPublication getStatut() { return statut; }
    public void setStatut(EtatPublication statut) { this.statut = statut; }
}
