package com.namoragroup.util;

import com.namoragroup.model.Parametres;

/** Gabarit HTML responsive aux couleurs de Madipafarm, avec logo intégré (CID). */
public final class MailTemplate {

    public static final String LOGO_CID = "logoMadipafarm";

    private static final String VERT = "#17402f";
    private static final String VERT_CLAIR = "#e8f1ea";
    private static final String OR = "#f2b632";
    private static final String FOND = "#f5f6f1";
    private static final String TEXTE = "#24332b";
    private static final String GRIS = "#5c6b61";

    private MailTemplate() {}

    public static String construire(String bandeau, String salutation, String corps,
                                    String code, String boutonTexte, String boutonUrl,
                                    String note, Parametres p) {
        Parametres cfg = p != null ? p : new Parametres();
        StringBuilder html = new StringBuilder(3200);
        html.append("<!doctype html><html lang=\"fr\"><head><meta charset=\"utf-8\">")
                .append("<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">")
                .append("<title>").append(e(bandeau)).append(" — Madipafarm</title></head>")
                .append("<body style=\"margin:0;padding:0;background:").append(FOND)
                .append(";font-family:Arial,Helvetica,sans-serif;color:").append(TEXTE).append(";\">")
                .append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:")
                .append(FOND).append(";padding:24px 12px;\"><tr><td align=\"center\">")
                .append("<table role=\"presentation\" width=\"600\" cellpadding=\"0\" cellspacing=\"0\" ")
                .append("style=\"width:100%;max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;")
                .append("box-shadow:0 6px 22px rgba(23,64,47,.12);\">")
                // Bandeau supérieur doré
                .append("<tr><td height=\"7\" style=\"background:").append(OR).append(";font-size:0;\">&nbsp;</td></tr>")
                // En-tête vert avec logo
                .append("<tr><td style=\"background:").append(VERT).append(";padding:22px 32px;\">")
                .append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\"><tr>")
                .append("<td width=\"68\" valign=\"middle\"><img src=\"cid:").append(LOGO_CID)
                .append("\" alt=\"Madipafarm\" width=\"58\" style=\"display:block;width:58px;height:auto;border-radius:8px;\"></td>")
                .append("<td valign=\"middle\" style=\"padding-left:12px;\">")
                .append("<div style=\"color:#ffffff;font-size:22px;font-weight:700;letter-spacing:.5px;\">MADIPAFARM</div>")
                .append("<div style=\"color:").append(OR).append(";font-size:12px;margin-top:3px;\">")
                .append("L’élevage de demain commence aujourd’hui.</div></td></tr></table></td></tr>")
                // Bande de titre vert clair
                .append("<tr><td style=\"background:").append(VERT_CLAIR).append(";border-left:5px solid ")
                .append(OR).append(";padding:16px 32px;color:").append(VERT)
                .append(";font-size:18px;font-weight:700;\">").append(e(bandeau)).append("</td></tr>")
                // Corps
                .append("<tr><td style=\"padding:30px 32px 20px;\">")
                .append("<p style=\"margin:0 0 14px;font-size:15px;\">").append(e(salutation)).append("</p>")
                .append("<p style=\"margin:0 0 18px;font-size:15px;line-height:1.6;color:").append(TEXTE).append(";\">")
                .append(corps).append("</p>");
        if (code != null && !code.isBlank()) {
            html.append("<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" ")
                    .append("style=\"background:").append(VERT_CLAIR).append(";border:2px dashed ").append(OR)
                    .append(";border-radius:10px;margin:0 0 20px;\"><tr><td align=\"center\" style=\"padding:18px;\">")
                    .append("<div style=\"font-size:12px;text-transform:uppercase;letter-spacing:1px;color:")
                    .append(GRIS).append(";\">Votre code de vérification</div>")
                    .append("<div style=\"font-size:34px;font-weight:700;letter-spacing:8px;color:")
                    .append(VERT).append(";margin-top:6px;\">").append(e(code)).append("</div>")
                    .append("<div style=\"font-size:12px;color:").append(GRIS)
                    .append(";margin-top:6px;\">Valable 15 minutes · ne le partagez avec personne</div>")
                    .append("</td></tr></table>");
        }
        if (boutonTexte != null && !boutonTexte.isBlank() && boutonUrl != null && !boutonUrl.isBlank()) {
            html.append("<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" style=\"margin:0 0 18px;\">")
                    .append("<tr><td style=\"border-radius:8px;background:").append(OR).append(";\">")
                    .append("<a href=\"").append(e(boutonUrl))
                    .append("\" style=\"display:inline-block;padding:12px 24px;color:").append(VERT)
                    .append(";font-weight:700;font-size:14px;text-decoration:none;\">")
                    .append(e(boutonTexte)).append("</a></td></tr></table>");
        }
        if (note != null && !note.isBlank()) {
            html.append("<p style=\"margin:0;font-size:13px;line-height:1.5;color:").append(GRIS).append(";\">")
                    .append(e(note)).append("</p>");
        }
        html.append("</td></tr>")
                // Bande d'informations
                .append("<tr><td style=\"background:").append(VERT_CLAIR).append(";padding:18px 32px;font-size:13px;")
                .append("border-top:3px solid ").append(OR).append(";color:").append(TEXTE).append(";\">")
                .append("<b>Contact Madipafarm</b><br>")
                .append(e(cfg.getAdresse() != null ? cfg.getAdresse() : "Thiès, Sénégal"))
                .append(" &nbsp;·&nbsp; ").append(e(cfg.getTelephone() != null ? cfg.getTelephone() : ""))
                .append(" &nbsp;·&nbsp; ").append(e(cfg.getEmail() != null ? cfg.getEmail() : ""))
                .append("</td></tr>")
                // Pied de page vert
                .append("<tr><td style=\"background:").append(VERT).append(";padding:18px 32px;color:#dce8df;font-size:12px;\">")
                .append("<a href=\"").append(e(nullTo(cfg.getFacebook()))).append("\" style=\"color:")
                .append(OR).append(";text-decoration:none;margin-right:14px;\">Facebook</a>")
                .append("<a href=\"").append(e(nullTo(cfg.getInstagram()))).append("\" style=\"color:")
                .append(OR).append(";text-decoration:none;margin-right:14px;\">Instagram</a>")
                .append("<a href=\"").append(e(nullTo(cfg.getTiktok()))).append("\" style=\"color:")
                .append(OR).append(";text-decoration:none;\">TikTok</a>")
                .append("<div style=\"margin-top:10px;\">© ").append(java.time.Year.now().getValue())
                .append(" Madipafarm · Cet e-mail est automatique, merci de ne pas y répondre.</div>")
                .append("</td></tr></table></td></tr></table></body></html>");
        return html.toString();
    }

    private static String nullTo(String s) { return s == null ? "#" : s; }

    private static String e(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                .replace("\"", "&quot;").replace("'", "&#39;");
    }
}
