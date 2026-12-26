package com.namoragroup.dto.response;

/** Réponse renvoyée après création d'une commande ou d'une inscription (aucun paiement). */
public record ConfirmationResponse(
        Long id,
        String reference,
        String statut,
        String message,
        String whatsappLien,
        String lienSuivi
) {
    public ConfirmationResponse(Long id, String reference, String statut, String message, String whatsappLien) {
        this(id, reference, statut, message, whatsappLien, null);
    }
}
