package com.namoragroup.dto.response;

import com.namoragroup.model.Formation;
import com.namoragroup.model.enums.StatutFormation;

import java.math.BigDecimal;
import java.time.LocalDate;

public record FormationResponse(
        Long id,
        String titre,
        String description,
        String objectifs,
        String programme,
        String imageCouverture,
        String duree,
        LocalDate dateDebut,
        LocalDate dateFin,
        String lieu,
        BigDecimal prix,
        int placesMax,
        long placesOccupees,
        int placesRestantes,
        LocalDate dateLimiteInscription,
        String conditionsParticipation,
        StatutFormation statut,
        boolean reservable
) {
    public static FormationResponse of(Formation f, long occupees, boolean reservable) {
        int restantes = Math.max(0, f.getPlacesMax() - (int) occupees);
        return new FormationResponse(f.getId(), f.getTitre(), f.getDescription(), f.getObjectifs(),
                f.getProgramme(), f.getImageCouverture(), f.getDuree(), f.getDateDebut(), f.getDateFin(),
                f.getLieu(), f.getPrix(), f.getPlacesMax(), occupees, restantes,
                f.getDateLimiteInscription(), f.getConditionsParticipation(), f.getStatut(), reservable);
    }
}
