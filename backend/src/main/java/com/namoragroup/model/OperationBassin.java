package com.namoragroup.model;

import com.namoragroup.model.enums.TypeOperationBassin;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "operations_bassin")
public class OperationBassin extends AbstractEntity {

    @Column(nullable = false)
    private Long bassinId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeOperationBassin type;

    @Column(nullable = false)
    private LocalDate dateOperation;

    private String espece;

    private Integer nombrePoissons;

    private BigDecimal quantite;

    private String unite;

    /** Paramètres relevés (pH, oxygène, température…). */
    private String parametreEau;

    @Column(columnDefinition = "TEXT")
    private String observations;

    public Long getBassinId() { return bassinId; }
    public void setBassinId(Long bassinId) { this.bassinId = bassinId; }
    public TypeOperationBassin getType() { return type; }
    public void setType(TypeOperationBassin type) { this.type = type; }
    public LocalDate getDateOperation() { return dateOperation; }
    public void setDateOperation(LocalDate dateOperation) { this.dateOperation = dateOperation; }
    public String getEspece() { return espece; }
    public void setEspece(String espece) { this.espece = espece; }
    public Integer getNombrePoissons() { return nombrePoissons; }
    public void setNombrePoissons(Integer nombrePoissons) { this.nombrePoissons = nombrePoissons; }
    public BigDecimal getQuantite() { return quantite; }
    public void setQuantite(BigDecimal quantite) { this.quantite = quantite; }
    public String getUnite() { return unite; }
    public void setUnite(String unite) { this.unite = unite; }
    public String getParametreEau() { return parametreEau; }
    public void setParametreEau(String parametreEau) { this.parametreEau = parametreEau; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
