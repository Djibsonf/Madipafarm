package com.namoragroup.dto.request;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;

public record PageContenuRequest(
        @NotBlank(message = "Le titre est obligatoire.") String titre,
        String sousTitre,
        String texte,
        String imageUrl,
        EtatPublication statut
) {}
