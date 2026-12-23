package com.namoragroup.controller;

import com.namoragroup.dto.response.RapportProduitResponse;
import com.namoragroup.service.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/rapports")
public class RapportController {

    private final RapportService data;
    private final PdfExportService pdf;
    private final ExcelExportService excel;

    public RapportController(RapportService data, PdfExportService pdf, ExcelExportService excel) {
        this.data = data;
        this.pdf = pdf;
        this.excel = excel;
    }

    @GetMapping("/statistiques")
    public List<RapportProduitResponse> topProduits() {
        return data.topProduits();
    }

    @GetMapping("/commandes/pdf")
    public ResponseEntity<byte[]> commandesPdf(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin)
            throws IOException {
        return fichier(pdf.commandes(debut, fin), "commandes.pdf", "application/pdf");
    }

    @GetMapping("/commandes/excel")
    public ResponseEntity<byte[]> commandesExcel(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime debut,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fin)
            throws IOException {
        return fichier(excel.commandes(debut, fin), "commandes.xlsx", XLSX);
    }

    @GetMapping("/inscriptions/pdf")
    public ResponseEntity<byte[]> inscriptionsPdf(@RequestParam(required = false) Long formationId) throws IOException {
        return fichier(pdf.inscriptions(formationId), "inscriptions.pdf", "application/pdf");
    }

    @GetMapping("/inscriptions/excel")
    public ResponseEntity<byte[]> inscriptionsExcel(@RequestParam(required = false) Long formationId) throws IOException {
        return fichier(excel.inscriptions(formationId), "inscriptions.xlsx", XLSX);
    }

    @GetMapping("/produits/pdf")
    public ResponseEntity<byte[]> produitsPdf() throws IOException {
        return fichier(pdf.produits(), "produits.pdf", "application/pdf");
    }

    @GetMapping("/produits/excel")
    public ResponseEntity<byte[]> produitsExcel() throws IOException {
        return fichier(excel.produits(), "produits.xlsx", XLSX);
    }

    @GetMapping("/clients/excel")
    public ResponseEntity<byte[]> clientsExcel() throws IOException {
        return fichier(excel.clients(), "clients.xlsx", XLSX);
    }

    @GetMapping("/resume/pdf")
    public ResponseEntity<byte[]> resumePdf() throws IOException {
        return fichier(pdf.resume(), "synthese.pdf", "application/pdf");
    }

    private static final String XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    private ResponseEntity<byte[]> fichier(byte[] contenu, String nom, String type) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(type))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + nom + "\"")
                .body(contenu);
    }
}
