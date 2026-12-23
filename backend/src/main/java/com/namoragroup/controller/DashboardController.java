package com.namoragroup.controller;

import com.namoragroup.dto.response.DashboardResponse;
import com.namoragroup.service.DashboardService;
import com.namoragroup.service.ExploitationDashboardService;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService service;
    private final ExploitationDashboardService exploitation;

    public DashboardController(DashboardService service, ExploitationDashboardService exploitation) {
        this.service = service;
        this.exploitation = exploitation;
    }

    @GetMapping
    public DashboardResponse resume() {
        return service.resume();
    }

    /**
     * Tableau de bord du Responsable d'exploitation : indicateurs de la ferme
     * (cheptel, santé, reproduction, productions, stocks, tâches, alertes, historique).
     * Les anciennes clés de suivi commercial restent présentes pour compatibilité.
     */
    @GetMapping("/responsable")
    public Map<String, Object> responsable() {
        DashboardResponse r = service.resume();
        Map<String, Object> out = new LinkedHashMap<>(exploitation.resume());
        out.put("commandesEnAttente", r.commandesEnAttente());
        out.put("inscriptionsEnAttente", r.inscriptionsEnAttente());
        out.put("formationsPubliees", r.formationsPubliees());
        out.put("messagesNonTraites", r.messagesNonTraites());
        out.put("dernieresCommandes", r.dernieresCommandes());
        out.put("dernieresInscriptions", r.dernieresInscriptions());
        out.put("derniersMessages", r.derniersMessages());
        return out;
    }
}
