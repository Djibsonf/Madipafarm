package com.namoragroup.dto.request;

import com.namoragroup.model.enums.StatutFormation;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.LocalDate;

public record FormationRequest(
        @NotBlank(message = "Le titre est obligatoire.") String titre,
        String description,
        String objectifs,
        String programme,
        String imageCouverture,
        String duree,
        LocalDate dateDebut,
        LocalDate dateFin,
        String lieu,
        BigDecimal prix,
        @Min(value = 1, message = "La capacité doit être positive.") Integer placesMax,
        LocalDate dateLimiteInscription,
        String conditionsParticipation,
        StatutFormation statut
) {}
