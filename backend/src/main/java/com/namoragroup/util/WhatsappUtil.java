package com.namoragroup.util;

import com.namoragroup.model.Commande;
import com.namoragroup.model.Inscription;
import com.namoragroup.model.enums.StatutCommande;
import com.namoragroup.model.enums.StatutInscription;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

/** Liens WhatsApp classiques (wa.me) avec message prérempli ; l'envoi reste manuel. */
public final class WhatsappUtil {

    private WhatsappUtil() {}

    public static String normaliser(String telephone) {
        if (telephone == null) return "";
        String digits = telephone.replaceAll("[^0-9]", "");
        if (digits.startsWith("00221")) return digits.substring(2);
        if (digits.startsWith("221") && digits.length() == 12) return digits;
        if (digits.length() == 9) return "221" + digits;
        return digits;
    }

    public static String lien(String telephone, String message) {
        String num = normaliser(telephone);
        if (num.isEmpty()) return "";
        return "https://wa.me/" + num + "?text=" + URLEncoder.encode(message, StandardCharsets.UTF_8);
    }

    public static String messageCommande(Commande c) {
        String produits = c.getLignes().stream()
                .map(l -> l.getQuantite() + " × " + l.getNomProduitSnapshot())
                .collect(java.util.stream.Collectors.joining(", "));
        String etat = c.getStatut() == StatutCommande.CONFIRMEE ? "confirmée"
                : c.getStatut() == StatutCommande.ANNULEE ? "annulée" : "enregistrée";
        return "Bonjour " + c.getNomComplet() + ", votre commande " + c.getReference()
                + " chez Madipafarm est " + etat + (produits.isEmpty() ? "." : " : " + produits + ".")
                + " Notre équipe vous contactera pour les modalités (aucun paiement en ligne).";
    }

    public static String messageInscription(Inscription i) {
        String etat = i.getStatut() == StatutInscription.CONFIRMEE ? "confirmée"
                : i.getStatut() == StatutInscription.REFUSEE || i.getStatut() == StatutInscription.ANNULEE
                        ? "non retenue" : "enregistrée";
        return "Bonjour " + i.getNomComplet() + ", votre inscription " + i.getReference()
                + " à la formation « " + (i.getFormation() == null ? "" : i.getFormation().getTitre())
                + " » est " + etat + ". Madipafarm vous contactera pour les modalités.";
    }

    public static String messageClient(String nom, String reference) {
        return "Bonjour " + (nom == null || nom.isBlank() ? "" : nom + ", ")
                + "nous vous écrivons au sujet de votre demande " + (reference == null ? "" : reference)
                + " chez Madipafarm.";
    }

    public static String messageCommande(String nom, String reference, List<String> produits) {
        return "Bonjour " + (nom == null || nom.isBlank() ? "" : nom + ", ")
                + "nous vous contactons au sujet de votre commande " + reference
                + (produits == null || produits.isEmpty() ? "" : " (" + String.join(", ", produits) + ")")
                + " chez Madipafarm. Modalités à convenir après confirmation.";
    }

    public static String messageInscription(String nom, String reference, String formation) {
        return "Bonjour " + (nom == null || nom.isBlank() ? "" : nom + ", ")
                + "nous vous contactons au sujet de votre inscription " + reference
                + (formation == null || formation.isBlank() ? "" : " à la formation « " + formation + " »")
                + " chez Madipafarm.";
    }
}
