package com.namoragroup.dto.request;

public record ParametresRequest(
        String nomPlateforme,
        String logoUrl,
        String telephone,
        String whatsapp,
        String email,
        String adresse,
        String facebook,
        String tiktok,
        String instagram,
        String texteFooter,
        Boolean notificationsActives
) {}
