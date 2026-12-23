package com.namoragroup.dto.request;

import com.namoragroup.model.enums.CategorieGalerie;
import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;

public record PhotoGalerieRequest(
        @NotBlank(message = "Le titre est obligatoire.") String titre,
        String description,
        CategorieGalerie categorie,
        Integer ordreAffichage,
        EtatPublication statut
) {}
