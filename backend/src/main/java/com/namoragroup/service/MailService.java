package com.namoragroup.service;

import com.namoragroup.model.Parametres;
import com.namoragroup.util.MailTemplate;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/** Envoi asynchrone des e-mails transactionnels HTML aux couleurs de Madipafarm. */
@Service
public class MailService {

    private static final Logger log = LoggerFactory.getLogger(MailService.class);

    private final JavaMailSender sender;
    private final ParametresService parametres;
    private final String from;
    private final String frontUrl;
    private final boolean enabled;
    private final byte[] logo;

    public MailService(JavaMailSender sender, ParametresService parametres,
                       @Value("${app.mail.from}") String from,
                       @Value("${app.front.url}") String frontUrl,
                       @Value("${app.mail.enabled:true}") boolean enabled) {
        this.sender = sender;
        this.parametres = parametres;
        this.from = from;
        this.frontUrl = frontUrl.endsWith("/") ? frontUrl.substring(0, frontUrl.length() - 1) : frontUrl;
        this.enabled = enabled;
        this.logo = chargerLogo();
    }

    private static byte[] chargerLogo() {
        try {
            return new ClassPathResource("static/logo.webp").getInputStream().readAllBytes();
        } catch (Exception ex) {
            log.warn("Logo Madipafarm introuvable pour les e-mails : {}", ex.getMessage());
            return new byte[0];
        }
    }

    @Async("mailExecutor")
    public void verification(String to, String nom, String code) {
        String lien = frontUrl + "/inscription?email=" + enc(to) + "&code=" + enc(code);
        envoyer(to, "Votre code de vérification Madipafarm",
                MailTemplate.construire("Activation de votre compte", salutation(nom),
                        "Bienvenue chez Madipafarm ! Pour activer votre compte, saisissez le code ci-dessous "
                                + "sur la page d’inscription. Ce code est valable 15 minutes.",
                        code, "Activer mon compte", lien,
                        "Si vous n’avez pas créé de compte, ignorez cet e-mail.", parametres.get()));
    }

    @Async("mailExecutor")
    public void reinitialisation(String to, String nom, String code) {
        String lien = frontUrl + "/mot-de-passe-oublie?email=" + enc(to);
        envoyer(to, "Réinitialisation de votre mot de passe Madipafarm",
                MailTemplate.construire("Nouveau mot de passe", salutation(nom),
                        "Vous avez demandé la réinitialisation de votre mot de passe. Saisissez le code "
                                + "ci-dessous avec votre nouveau mot de passe. Ce code expire dans 15 minutes.",
                        code, "Réinitialiser mon mot de passe", lien,
                        "Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.", parametres.get()));
    }

    @Async("mailExecutor")
    public void motDePasseModifie(String to, String nom) {
        envoyer(to, "Mot de passe modifié — Madipafarm",
                MailTemplate.construire("Compte sécurisé", salutation(nom),
                        "Votre mot de passe Madipafarm a été modifié avec succès. Vous pouvez désormais "
                                + "vous connecter avec vos nouveaux identifiants.",
                        null, "Se connecter", frontUrl + "/connexion",
                        "Si vous n’êtes pas à l’origine de cette modification, contactez-nous immédiatement.",
                        parametres.get()));
    }

    @Async("mailExecutor")
    public void motDePasseReinitialise(String to, String nom, String motDePasse) {
        envoyer(to, "Mot de passe réinitialisé — Madipafarm",
                MailTemplate.construire("Nouveau mot de passe", salutation(nom),
                        "Un administrateur a réinitialisé le mot de passe de votre compte Madipafarm.<br><br>"
                                + "Votre nouveau mot de passe temporaire est : <b>" + e(motDePasse) + "</b>"
                                + "<br><br>Connectez-vous puis changez-le depuis la page « Changer mot de passe ».",
                        null, "Se connecter", frontUrl + "/connexion",
                        "Si vous n’êtes pas à l’origine de cette demande, contactez-nous immédiatement.",
                        parametres.get()));
    }

    @Async("mailExecutor")
    public void bienvenue(String to, String nom) {
        envoyer(to, "Bienvenue chez Madipafarm !",
                MailTemplate.construire("Votre compte est activé", salutation(nom),
                        "Votre adresse e-mail est vérifiée. Vous pouvez maintenant commander nos produits, "
                                + "réserver une formation et suivre vos demandes.",
                        null, "Découvrir Madipafarm", frontUrl,
                        "Aucun paiement en ligne n’est requis : notre équipe vous confirme chaque demande.",
                        parametres.get()));
    }

    @Async("mailExecutor")
    public void confirmationCommande(String to, String nom, String reference, String total) {
        envoyer(to, "Confirmation de votre commande " + reference,
                MailTemplate.construire("Commande enregistrée", salutation(nom),
                        "Nous avons bien reçu votre commande <b>" + e(reference) + "</b> (total estimé : <b>"
                                + e(total) + " FCFA</b>). L’équipe Madipafarm vous contactera par téléphone "
                                + "ou WhatsApp pour confirmer les produits et les modalités.",
                        null, "Voir mes produits", frontUrl + "/nos-produits",
                        "Aucun paiement en ligne n’est demandé à ce stade.", parametres.get()));
    }

    @Async("mailExecutor")
    public void confirmationInscription(String to, String nom, String reference, String formation) {
        envoyer(to, "Confirmation de votre inscription " + reference,
                MailTemplate.construire("Inscription enregistrée", salutation(nom),
                        "Votre inscription à la formation <b>" + e(formation) + "</b> a été enregistrée sous "
                                + "la référence <b>" + e(reference) + "</b>. Elle sera confirmée par l’équipe.",
                        null, "Voir les formations", frontUrl + "/formations",
                        "Merci de nous contacter pour toute question sur les modalités.", parametres.get()));
    }

    @Async("mailExecutor")
    public void accuseContact(String to, String nom) {
        envoyer(to, "Votre message a bien été reçu — Madipafarm",
                MailTemplate.construire("Message reçu", salutation(nom),
                        "Merci de nous avoir écrit. Votre message a été transmis à l’équipe Madipafarm, "
                                + "qui vous répondra dans les plus brefs délais.",
                        null, "Retour à l’accueil", frontUrl,
                        "Vous pouvez aussi nous joindre sur WhatsApp pour une réponse rapide.", parametres.get()));
    }

    private void envoyer(String to, String sujet, String html) {
        if (!enabled || to == null || to.isBlank()) return;
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(to.trim());
            helper.setSubject(sujet);
            helper.setText(html, true);
            if (logo.length > 0) {
                helper.addInline(MailTemplate.LOGO_CID, new ByteArrayResource(logo), "image/webp");
            }
            sender.send(message);
        } catch (Exception ex) {
            log.warn("Envoi d'e-mail impossible vers {} : {}", to, ex.getMessage());
        }
    }

    private static String salutation(String nom) {
        return "Bonjour " + (nom == null || nom.isBlank() ? "et bienvenue" : e(nom)) + ",";
    }

    private static String e(String s) {
        return s == null ? "" : s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }

    private static String enc(String s) {
        return java.net.URLEncoder.encode(s == null ? "" : s, java.nio.charset.StandardCharsets.UTF_8);
    }
}
