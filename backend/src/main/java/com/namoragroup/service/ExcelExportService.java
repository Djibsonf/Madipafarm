package com.namoragroup.service;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

/** Génération des exports Excel .xlsx (Apache POI). */
@Service
public class ExcelExportService {

    private final RapportService rapport;

    public ExcelExportService(RapportService rapport) {
        this.rapport = rapport;
    }

    public byte[] commandes(LocalDateTime debut, LocalDateTime fin) throws IOException {
        return generer("Commandes", rapport.colonnesCommandes(),
                rapport.commandes(debut, fin).stream().map(rapport::ligneCommande).toList());
    }

    public byte[] inscriptions(Long formationId) throws IOException {
        return generer("Participants", rapport.colonnesInscriptions(),
                rapport.inscriptions(formationId).stream().map(rapport::ligneInscription).toList());
    }

    public byte[] produits() throws IOException {
        List<Object[]> rows = rapport.topProduits().stream()
                .map(p -> new Object[]{p.nom(), p.quantite(), p.total()}).toList();
        return generer("Produits", new String[]{"Produit", "Quantité", "Total FCFA"}, rows);
    }

    public byte[] clients() throws IOException {
        List<Object[]> rows = rapport.clients().stream()
                .map(c -> new Object[]{c.getNomComplet(), c.getTelephone(), c.getEmail() == null ? "" : c.getEmail(),
                        c.getLocalite() == null ? "" : c.getLocalite(), c.getOrigine().name(), c.isActif()})
                .toList();
        return generer("Clients", new String[]{"Nom", "Téléphone", "Email", "Localité", "Origine", "Actif"}, rows);
    }

    private byte[] generer(String feuille, String[] entetes, List<Object[]> rows) throws IOException {
        try (Workbook wb = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = wb.createSheet(feuille);
            Font headerFont = wb.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            CellStyle headerStyle = wb.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_GREEN.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            Row head = sheet.createRow(0);
            for (int i = 0; i < entetes.length; i++) {
                Cell cell = head.createCell(i);
                cell.setCellValue(entetes[i]);
                cell.setCellStyle(headerStyle);
            }
            int r = 1;
            for (Object[] row : rows) {
                Row line = sheet.createRow(r++);
                for (int i = 0; i < row.length; i++) {
                    Object v = row[i];
                    Cell cell = line.createCell(i);
                    if (v == null) cell.setBlank();
                    else if (v instanceof Number n) cell.setCellValue(n.doubleValue());
                    else if (v instanceof Boolean b) cell.setCellValue(b);
                    else cell.setCellValue(String.valueOf(v));
                }
            }
            for (int i = 0; i < entetes.length; i++) {
                sheet.autoSizeColumn(i);
            }
            wb.write(out);
            return out.toByteArray();
        }
    }
}
