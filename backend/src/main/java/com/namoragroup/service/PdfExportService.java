package com.namoragroup.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.namoragroup.dto.response.RapportProduitResponse;
import com.namoragroup.model.Commande;
import com.namoragroup.model.Inscription;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Génération des rapports PDF (OpenPDF). */
@Service
public class PdfExportService {

    private final RapportService rapport;

    public PdfExportService(RapportService rapport) {
        this.rapport = rapport;
    }

    public byte[] commandes(LocalDateTime debut, LocalDateTime fin) throws IOException {
        List<Object[]> rows = rapport.commandes(debut, fin).stream().map(rapport::ligneCommande).toList();
        return generer("Rapport des commandes — Madipafarm", rapport.colonnesCommandes(), rows);
    }

    public byte[] inscriptions(Long formationId) throws IOException {
        List<Object[]> rows = rapport.inscriptions(formationId).stream().map(rapport::ligneInscription).toList();
        return generer("Liste des participants — Madipafarm", rapport.colonnesInscriptions(), rows);
    }

    public byte[] produits() throws IOException {
        List<Object[]> rows = rapport.topProduits().stream()
                .map(p -> new Object[]{p.nom(), p.quantite(), p.total()}).toList();
        return generer("Produits les plus commandés — Madipafarm",
                new String[]{"Produit", "Quantité", "Total FCFA"}, rows);
    }

    public byte[] resume() throws IOException {
        List<Object[]> rows = new ArrayList<>();
        rapport.topProduits().forEach(p -> rows.add(new Object[]{p.nom(), p.quantite(), p.total()}));
        return generer("Synthèse commerciale — Madipafarm",
                new String[]{"Produit", "Quantité", "Total FCFA"}, rows);
    }

    private byte[] generer(String titre, String[] entetes, List<Object[]> rows) throws IOException {
        Document doc = new Document(PageSize.A4.rotate(), 30, 30, 36, 36);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            PdfWriter.getInstance(doc, out);
            doc.open();
            Font titreFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 15, Color.DARK_GRAY);
            Font enteteFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.DARK_GRAY);
            doc.add(new Paragraph(titre, titreFont));
            doc.add(new Paragraph("Édité le " + LocalDateTime.now().toString()
                    + " · " + rows.size() + " ligne(s)", cellFont));
            doc.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(entetes.length);
            table.setWidthPercentage(100);
            for (String h : entetes) {
                PdfPCell cell = new PdfPCell(new Phrase(h, enteteFont));
                cell.setBackgroundColor(new Color(20, 83, 45));
                cell.setPadding(5);
                table.addCell(cell);
            }
            for (Object[] row : rows) {
                for (Object value : row) {
                    PdfPCell cell = new PdfPCell(new Phrase(value == null ? "" : String.valueOf(value), cellFont));
                    cell.setPadding(4);
                    table.addCell(cell);
                }
            }
            doc.add(table);
        } catch (com.lowagie.text.DocumentException ex) {
            throw new IOException("Impossible de générer le PDF.", ex);
        } finally {
            doc.close();
        }
        return out.toByteArray();
    }
}
