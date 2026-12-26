package com.namoragroup.controller;

import com.namoragroup.dto.request.InscriptionRequest;
import com.namoragroup.dto.response.ConfirmationResponse;
import com.namoragroup.model.Inscription;
import com.namoragroup.model.enums.StatutInscription;
import com.namoragroup.service.*;
import com.namoragroup.util.LienSuivi;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inscriptions")
public class InscriptionController {

    private final InscriptionService service;
    private final PdfExportService pdf;
    private final ExcelExportService excel;
    private final AuthService auth;

    public InscriptionController(InscriptionService service, PdfExportService pdf,
                                 ExcelExportService excel, AuthService auth) {
        this.service = service;
        this.pdf = pdf;
        this.excel = excel;
        this.auth = auth;
    }

    @PostMapping
    public ResponseEntity<ConfirmationResponse> reserver(@Valid @RequestBody InscriptionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req, false));
    }

    @PostMapping("/manuelle")
    public ResponseEntity<ConfirmationResponse> ajouterManuelle(@Valid @RequestBody InscriptionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(req, true));
    }

    @GetMapping
    public List<Inscription> lister(@RequestParam(required = false) Long formationId,
                                    @RequestParam(required = false) StatutInscription statut,
                                    @RequestParam(required = false) String recherche) {
        List<Inscription> liste = formationId == null ? service.findAll() : service.findByFormation(formationId);
        if (statut != null) liste = liste.stream().filter(i -> i.getStatut() == statut).toList();
        if (recherche != null && !recherche.isBlank()) {
            String q = recherche.toLowerCase();
            liste = liste.stream().filter(i -> i.getNomComplet().toLowerCase().contains(q)
                    || i.getTelephone().contains(q) || i.getReference().toLowerCase().contains(q)).toList();
        }
        return liste;
    }

    @GetMapping("/{id}")
    public Inscription un(@PathVariable Long id) {
        return service.findById(id);
    }

    @GetMapping("/{id}/lien-suivi")
    public Map<String, String> lienSuivi(@PathVariable Long id, HttpServletRequest request) {
        auth.exigerEquipe(request);
        Inscription i = service.findById(id);
        return Map.of("lien", LienSuivi.inscription(i.getReference(), i.getJetonSuivi()));
    }

    @PutMapping("/{id}")
    public Inscription modifier(@PathVariable Long id, @Valid @RequestBody InscriptionRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/statut")
    public Inscription statut(@PathVariable Long id, @RequestParam StatutInscription statut) {
        return service.changerStatut(id, statut);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(@RequestParam(required = false) Long formationId) throws IOException {
        return fichier(pdf.inscriptions(formationId), "participants.pdf",
                "application/pdf");
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(@RequestParam(required = false) Long formationId) throws IOException {
        return fichier(excel.inscriptions(formationId), "participants.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    private ResponseEntity<byte[]> fichier(byte[] contenu, String nom, String type) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(type))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + nom + "\"")
                .body(contenu);
    }
}
