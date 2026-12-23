package com.namoragroup.model;

import com.namoragroup.model.enums.StatutOperation;
import com.namoragroup.model.enums.TypeOperationAgricole;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "operations_agricoles")
public class OperationAgricole extends AbstractEntity {

    @Column(nullable = false)
    private Long parcelleId;

    private Long cultureId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeOperationAgricole type;

    @Column(nullable = false)
    private LocalDate dateOperation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutOperation statut = StatutOperation.REALISEE;

    private BigDecimal quantite;

    private String unite;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getParcelleId() { return parcelleId; }
    public void setParcelleId(Long parcelleId) { this.parcelleId = parcelleId; }
    public Long getCultureId() { return cultureId; }
    public void setCultureId(Long cultureId) { this.cultureId = cultureId; }
    public TypeOperationAgricole getType() { return type; }
    public void setType(TypeOperationAgricole type) { this.type = type; }
    public LocalDate getDateOperation() { return dateOperation; }
    public void setDateOperation(LocalDate dateOperation) { this.dateOperation = dateOperation; }
    public StatutOperation getStatut() { return statut; }
    public void setStatut(StatutOperation statut) { this.statut = statut; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
