package com.namoragroup.dto.request;

import com.namoragroup.model.enums.ModeInscription;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InscriptionRequest(
        @NotNull(message = "La formation est obligatoire.") Long formationId,
        Long clientId,
        @NotBlank(message = "Le nom est obligatoire.") String nom,
        @NotBlank(message = "Le prénom est obligatoire.") String prenom,
        @NotBlank(message = "Le téléphone est obligatoire.") String telephone,
        String email,
        String localite,
        String informations,
        ModeInscription mode
) {}
