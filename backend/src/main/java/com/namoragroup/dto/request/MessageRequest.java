package com.namoragroup.dto.request;

import jakarta.validation.constraints.NotBlank;

public record MessageRequest(
        @NotBlank(message = "Le nom est obligatoire.") String nom,
        @NotBlank(message = "Le téléphone est obligatoire.") String telephone,
        String email,
        @NotBlank(message = "Le message est obligatoire.") String message
) {}
