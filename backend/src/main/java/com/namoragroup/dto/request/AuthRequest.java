package com.namoragroup.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AuthRequest(
        @NotBlank String nom,
        String telephone,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères.") String password,
        @NotBlank(message = "Veuillez confirmer le mot de passe.") String confirmation
) {}
