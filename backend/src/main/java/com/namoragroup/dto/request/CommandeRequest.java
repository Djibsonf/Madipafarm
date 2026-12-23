package com.namoragroup.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record CommandeRequest(
        @NotBlank(message = "Le nom est obligatoire.") String nom,
        @NotBlank(message = "Le téléphone est obligatoire.") String telephone,
        String email,
        String localite,
        String commentaire,
        String observationsInternes,
        boolean manuelle,
        @NotEmpty(message = "Le panier ne peut pas être vide.") List<LigneCommandeRequest> lignes
) {}
