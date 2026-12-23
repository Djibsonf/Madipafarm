package com.namoragroup.model;

import com.namoragroup.model.enums.CategorieStock;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "articles_stock")
public class ArticleStock extends AbstractEntity {

    @Column(nullable = false)
    private String nom;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CategorieStock categorie;

    private String unite;

    private BigDecimal quantite = BigDecimal.ZERO;

    private BigDecimal seuilAlerte = BigDecimal.ZERO;

    private LocalDate datePeremption;

    private Long fournisseurId;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public CategorieStock getCategorie() { return categorie; }
    public void setCategorie(CategorieStock categorie) { this.categorie = categorie; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public BigDecimal getSeuilAlerte() { return seuilAlerte; }
    public void setSeuilAlerte(BigDecimal seuilAlerte) { this.seuilAlerte = seuilAlerte; }
    public LocalDate getDatePeremption() { return datePeremption; }
    public void setDatePeremption(LocalDate datePeremption) { this.datePeremption = datePeremption; }
    public Long getFournisseurId() { return fournisseurId; }
    public void setFournisseurId(Long fournisseurId) { this.fournisseurId = fournisseurId; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
