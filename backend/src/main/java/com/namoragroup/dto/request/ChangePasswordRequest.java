package com.namoragroup.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        @NotBlank String actuel,
        @NotBlank @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères.") String password,
        @NotBlank(message = "Veuillez confirmer le mot de passe.") String confirmation
) {}
