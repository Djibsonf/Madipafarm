package com.namoragroup.dto.request;

import jakarta.validation.constraints.Min;
import java.math.BigDecimal;

public record LigneCommandeRequest(
        Long produitId,
        String produitNom,
        String categorie,
        BigDecimal prixUnitaire,
        @Min(value = 1, message = "La quantité doit être au moins 1.") int quantite
) {}
