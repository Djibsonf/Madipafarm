package com.namoragroup.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;

@Entity
@Table(name = "commande_lignes")
public class CommandeLigne extends AbstractEntity {

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "commande_id", nullable = false)
    private Commande commande;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "produit_id")
    private Produit produit;

    @Column(nullable = false)
    private String nomProduitSnapshot;

    private String categorieSnapshot;

    @Column(nullable = false)
    private BigDecimal prixUnitaireSnapshot = BigDecimal.ZERO;

    @Column(nullable = false)
    private int quantite;

    @Column(nullable = false)
    private BigDecimal sousTotal = BigDecimal.ZERO;

    public Commande getCommande() { return commande; }
    public void setCommande(Commande commande) { this.commande = commande; }
    public Produit getProduit() { return produit; }
    public void setProduit(Produit produit) { this.produit = produit; }
    public String getNomProduitSnapshot() { return nomProduitSnapshot; }
    public void setNomProduitSnapshot(String v) { this.nomProduitSnapshot = v; }
    public String getCategorieSnapshot() { return categorieSnapshot; }
    public void setCategorieSnapshot(String v) { this.categorieSnapshot = v; }
    public BigDecimal getPrixUnitaireSnapshot() { return prixUnitaireSnapshot; }
    public void setPrixUnitaireSnapshot(BigDecimal v) { this.prixUnitaireSnapshot = v; }
    public int getQuantite() { return quantite; }
    public void setQuantite(int quantite) { this.quantite = quantite; }
    public BigDecimal getSousTotal() { return sousTotal; }
    public void setSousTotal(BigDecimal sousTotal) { this.sousTotal = sousTotal; }
}
