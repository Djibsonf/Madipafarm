package com.namoragroup.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "besoins_approvisionnement")
public class BesoinApprovisionnement extends AbstractEntity {

    private Long fournisseurId;

    @Column(nullable = false)
    private String article;

    private BigDecimal quantite;

    private String unite;

    private LocalDate dateBesoin;

    /** EN_ATTENTE, COMMANDE, RECU, ANNULE. */
    private String statut = "EN_ATTENTE";

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getFournisseurId() { return fournisseurId; }
    public void setFournisseurId(Long fournisseurId) { this.fournisseurId = fournisseurId; }
    public String getArticle() { return article; }
    public void setArticle(String article) { this.article = article; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public LocalDate getDateBesoin() { return dateBesoin; }
    public void setDateBesoin(LocalDate dateBesoin) { this.dateBesoin = dateBesoin; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
