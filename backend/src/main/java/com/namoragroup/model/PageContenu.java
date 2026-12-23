package com.namoragroup.model;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.persistence.*;

@Entity
@Table(name = "pages_contenu")
public class PageContenu extends AbstractEntity {

    @Column(nullable = false, unique = true)
    private String cle;

    @Column(nullable = false)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String sousTitre;

    @Column(columnDefinition = "MEDIUMTEXT")
    private String texte;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EtatPublication statut = EtatPublication.PUBLIE;

    public String getCle() { return cle; }
    public void setCle(String cle) { this.cle = cle; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getSousTitre() { return sousTitre; }
    public void setSousTitre(String sousTitre) { this.sousTitre = sousTitre; }
    public String getTexte() { return texte; }
    public void setTexte(String texte) { this.texte = texte; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public EtatPublication getStatut() { return statut; }
    public void setStatut(EtatPublication statut) { this.statut = statut; }
}
