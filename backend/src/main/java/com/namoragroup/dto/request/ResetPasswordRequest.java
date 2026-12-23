package com.namoragroup.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequest(
        @NotBlank String code,
        @NotBlank @Size(min = 6, message = "Le mot de passe doit contenir au moins 6 caractères.") String password
) {}
