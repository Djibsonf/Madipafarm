package com.namoragroup.controller;

import com.namoragroup.model.Tache;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.EmployeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employes")
public class EmployeController {

    private final EmployeService service;
    private final AccesExploitationService acces;

    public EmployeController(EmployeService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    @GetMapping
    public List<Map<String, Object>> lister() {
        acces.exigerExploitation();
        return service.lister().stream().map(service::resume).toList();
    }

    @GetMapping("/{id}")
    public Map<String, Object> un(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.resume(service.findById(id));
    }

    @GetMapping("/{id}/historique")
    public Map<String, Object> historique(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.historique(id);
    }

    /** Ajoute une observation sur une intervention (tâche) réalisée par un employé. */
    @PostMapping("/taches/{tacheId}/observations")
    public Tache ajouterObservation(@PathVariable Long tacheId, @RequestBody Map<String, String> body) {
        acces.exigerExploitation();
        return service.ajouterObservation(tacheId, body.get("observation"));
    }
}
