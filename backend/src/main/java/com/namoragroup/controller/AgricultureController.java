package com.namoragroup.controller;

import com.namoragroup.model.Culture;
import com.namoragroup.model.OperationAgricole;
import com.namoragroup.model.Parcelle;
import com.namoragroup.model.enums.StatutCulture;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.AgricultureService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agriculture")
public class AgricultureController {

    private final AgricultureService service;
    private final AccesExploitationService acces;

    public AgricultureController(AgricultureService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    // ---------- Parcelles ----------

    @GetMapping("/parcelles")
    public List<Parcelle> parcelles() {
        acces.exigerExploitation();
        return service.listerParcelles();
    }

    @GetMapping("/parcelles/{id}")
    public Parcelle parcelle(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findParcelle(id);
    }

    @GetMapping("/parcelles/{id}/historique")
    public Map<String, Object> historiqueParcelle(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.historiqueParcelle(id);
    }

    @PostMapping("/parcelles")
    public ResponseEntity<Parcelle> creerParcelle(@RequestBody Parcelle req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerParcelle(req));
    }

    @PutMapping("/parcelles/{id}")
    public Parcelle modifierParcelle(@PathVariable Long id, @RequestBody Parcelle req) {
        acces.exigerExploitation();
        return service.modifierParcelle(id, req);
    }

    @DeleteMapping("/parcelles/{id}")
    public ResponseEntity<Void> supprimerParcelle(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerParcelle(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Cultures ----------

    @GetMapping("/cultures")
    public List<Culture> cultures(@RequestParam(required = false) Long parcelleId,
                                  @RequestParam(required = false) StatutCulture statut) {
        acces.exigerExploitation();
        return service.listerCultures(parcelleId, statut);
    }

    @PostMapping("/cultures")
    public ResponseEntity<Culture> creerCulture(@RequestBody Culture req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerCulture(req));
    }

    @PutMapping("/cultures/{id}")
    public Culture modifierCulture(@PathVariable Long id, @RequestBody Culture req) {
        acces.exigerExploitation();
        return service.modifierCulture(id, req);
    }

    @PatchMapping("/cultures/{id}/recolte")
    public Culture recolter(@PathVariable Long id, @RequestBody Culture req) {
        acces.exigerExploitation();
        return service.recolter(id, req);
    }

    @DeleteMapping("/cultures/{id}")
    public ResponseEntity<Void> supprimerCulture(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerCulture(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Opérations agricoles ----------

    @GetMapping("/operations")
    public List<OperationAgricole> operations(@RequestParam(required = false) Long parcelleId,
                                              @RequestParam(required = false) Long cultureId) {
        acces.exigerExploitation();
        return service.listerOperations(parcelleId, cultureId);
    }

    @PostMapping("/operations")
    public ResponseEntity<OperationAgricole> creerOperation(@RequestBody OperationAgricole req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerOperation(req));
    }

    @PutMapping("/operations/{id}")
    public OperationAgricole modifierOperation(@PathVariable Long id, @RequestBody OperationAgricole req) {
        acces.exigerExploitation();
        return service.modifierOperation(id, req);
    }

    @DeleteMapping("/operations/{id}")
    public ResponseEntity<Void> supprimerOperation(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerOperation(id);
        return ResponseEntity.noContent().build();
    }
}
