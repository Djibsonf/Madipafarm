package com.namoragroup.dto.response;

import java.util.List;
import java.util.Map;

public record DashboardResponse(
        long totalClients,
        long totalProduits,
        long totalCommandes,
        long commandesEnAttente,
        long commandesConfirmees,
        long commandesAnnuellesValidees,
        long formationsPubliees,
        long totalInscriptions,
        long inscriptionsEnAttente,
        long placesDisponibles,
        long messagesNonTraites,
        long notificationsNonLues,
        List<Map<String, Object>> dernieresCommandes,
        List<Map<String, Object>> dernieresInscriptions,
        List<Map<String, Object>> derniersMessages,
        List<Map<String, Object>> evolutionCommandes,
        List<Map<String, Object>> evolutionInscriptions,
        Map<String, Long> commandesParStatut,
        Map<String, Long> inscriptionsParStatut
) {}
