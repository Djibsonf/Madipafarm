package com.namoragroup.dto.request;

import com.namoragroup.model.enums.EtatPublication;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public record ActualiteRequest(
        @NotBlank(message = "Le titre est obligatoire.") String titre,
        String description,
        String categorie,
        String imageUrl,
        LocalDate datePublication,
        EtatPublication statut
) {}
