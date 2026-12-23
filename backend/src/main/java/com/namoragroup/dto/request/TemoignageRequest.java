package com.namoragroup.dto.request;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;

public record TemoignageRequest(
        @NotBlank(message = "Le nom est obligatoire.") String nom,
        String role,
        @NotBlank(message = "Le texte est obligatoire.") String texte,
        String imageUrl,
        EtatPublication statut,
        Integer ordreAffichage
) {}
