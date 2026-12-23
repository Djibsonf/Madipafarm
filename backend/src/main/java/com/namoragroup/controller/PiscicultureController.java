package com.namoragroup.controller;

import com.namoragroup.model.Bassin;
import com.namoragroup.model.OperationBassin;
import com.namoragroup.service.AccesExploitationService;
import com.namoragroup.service.PiscicultureService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pisciculture")
public class PiscicultureController {

    private final PiscicultureService service;
    private final AccesExploitationService acces;

    public PiscicultureController(PiscicultureService service, AccesExploitationService acces) {
        this.service = service;
        this.acces = acces;
    }

    // ---------- Bassins ----------

    @GetMapping("/bassins")
    public List<Bassin> bassins() {
        acces.exigerExploitation();
        return service.listerBassins();
    }

    @GetMapping("/bassins/{id}")
    public Bassin bassin(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.findBassin(id);
    }

    @GetMapping("/bassins/{id}/historique")
    public Map<String, Object> historique(@PathVariable Long id) {
        acces.exigerExploitation();
        return service.historiqueBassin(id);
    }

    @PostMapping("/bassins")
    public ResponseEntity<Bassin> creerBassin(@RequestBody Bassin req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerBassin(req));
    }

    @PutMapping("/bassins/{id}")
    public Bassin modifierBassin(@PathVariable Long id, @RequestBody Bassin req) {
        acces.exigerExploitation();
        return service.modifierBassin(id, req);
    }

    @DeleteMapping("/bassins/{id}")
    public ResponseEntity<Void> supprimerBassin(@PathVariable Long id) {
        acces.exigerAdmin();
        service.supprimerBassin(id);
        return ResponseEntity.noContent().build();
    }

    // ---------- Opérations sur bassins ----------

    @GetMapping("/operations")
    public List<OperationBassin> operations(@RequestParam(required = false) Long bassinId) {
        acces.exigerExploitation();
        return service.listerOperations(bassinId);
    }

    @PostMapping("/operations")
    public ResponseEntity<OperationBassin> creerOperation(@RequestBody OperationBassin req) {
        acces.exigerExploitation();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creerOperation(req));
    }

    @PutMapping("/operations/{id}")
    public OperationBassin modifierOperation(@PathVariable Long id, @RequestBody OperationBassin req) {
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
