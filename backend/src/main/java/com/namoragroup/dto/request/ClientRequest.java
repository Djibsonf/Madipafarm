package com.namoragroup.dto.request;

import com.namoragroup.model.enums.OrigineClient;
import jakarta.validation.constraints.NotBlank;

public record ClientRequest(
        @NotBlank(message = "Le nom est obligatoire.") String nom,
        String prenom,
        @NotBlank(message = "Le téléphone est obligatoire.") String telephone,
        String email,
        String localite,
        String adresse,
        String observations,
        OrigineClient origine
) {}
