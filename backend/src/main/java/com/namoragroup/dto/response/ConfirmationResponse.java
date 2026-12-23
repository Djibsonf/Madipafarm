package com.namoragroup.dto.response;

public record ConfirmationResponse(
        Long id,
        String reference,
        String statut,
        String message,
        String whatsappLien
) {}
