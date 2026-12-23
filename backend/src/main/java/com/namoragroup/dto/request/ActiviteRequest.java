package com.namoragroup.dto.request;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;

public record ActiviteRequest(
        @NotBlank(message = "Le slug est obligatoire.") String slug,
        @NotBlank(message = "Le titre est obligatoire.") String titre,
        String descriptionCourte,
        String descriptionDetaillee,
        String objectifs,
        String particularites,
        String informationsComplementaires,
        String imageUrl,
        EtatPublication statut,
        Integer ordreAffichage
) {}
