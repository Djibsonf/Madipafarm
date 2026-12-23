package com.namoragroup.dto.response;

import java.math.BigDecimal;

public record RapportProduitResponse(
        String nom,
        long quantite,
        BigDecimal total
) {}
