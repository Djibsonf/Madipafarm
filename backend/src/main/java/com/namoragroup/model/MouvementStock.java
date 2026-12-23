package com.namoragroup.model;

import com.namoragroup.model.enums.TypeMouvementStock;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "mouvements_stock")
public class MouvementStock extends AbstractEntity {

    @Column(nullable = false)
    private Long articleId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeMouvementStock type;

    @Column(nullable = false)
    private BigDecimal quantite;

    @Column(nullable = false)
    private LocalDate dateMouvement;

    private Long fournisseurId;

    private String motif;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getArticleId() { return articleId; }
    public void setArticleId(Long articleId) { this.articleId = articleId; }
    public TypeMouvementStock getType() { return type; }
    public void setType(TypeMouvementStock type) { this.type = type; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public LocalDate getDateMouvement() { return dateMouvement; }
    public void setDateMouvement(LocalDate dateMouvement) { this.dateMouvement = dateMouvement; }
    public Long getFournisseurId() { return fournisseurId; }
    public void setFournisseurId(Long fournisseurId) { this.fournisseurId = fournisseurId; }
    public String getMotif() { return motif; }
    public void setMotif(String motif) { this.motif = motif; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
