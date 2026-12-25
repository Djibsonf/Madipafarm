package com.namoragroup.dto.request;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;

public record ActiviteRequest(
        @NotBlank(message = "Le titre est obligatoire.") String titre,
        String description,
        String objectifs,
        String imageUrl,
        EtatPublication statut,
        Integer ordreAffichage
) {}
