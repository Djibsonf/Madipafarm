package com.namoragroup.service;

import com.namoragroup.dto.request.AuthRequest;
import com.namoragroup.dto.request.ChangePasswordRequest;
import com.namoragroup.dto.request.EmailRequest;
import com.namoragroup.dto.request.ResetPasswordRequest;
import com.namoragroup.dto.request.VerifyCodeRequest;
import com.namoragroup.exception.BusinessException;
import com.namoragroup.model.Utilisateur;
import com.namoragroup.model.enums.OrigineClient;
import com.namoragroup.model.enums.RoleName;
import com.namoragroup.repository.UtilisateurRepository;
import com.namoragroup.security.CookieService;
import com.namoragroup.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/** Inscription avec code par e-mail, connexion par cookies HttpOnly et réinitialisation sécurisée. */
@Service
public class AuthService {

    private static final int CODE_MINUTES = 15;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UtilisateurRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final CookieService cookies;
    private final ClientService clients;
    private final UtilisateurService utilisateurs;
    private final AuditService audit;
    private final MailService mail;

    public AuthService(UtilisateurRepository users, PasswordEncoder encoder, JwtService jwt,
                       CookieService cookies, ClientService clients, UtilisateurService utilisateurs,
                       AuditService audit, MailService mail) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.cookies = cookies;
        this.clients = clients;
        this.utilisateurs = utilisateurs;
        this.audit = audit;
        this.mail = mail;
    }

    @Transactional
    public Map<String, Object> register(AuthRequest req) {
        verifierConfirmation(req.password(), req.confirmation());
        Utilisateur u = utilisateurs.creer(req.nom(), "", req.email(), req.telephone(),
                req.password(), RoleName.CLIENT);
        u.setActif(false);
        envoyerCodeVerification(u);
        clients.obtenirOuCreer(req.nom(), "", req.telephone(), u.getEmail(), null, OrigineClient.COMPTE);
        audit.record("INSCRIPTION", "Utilisateur", u.getId(), u.getEmail() + " (code envoyé)");
        Map<String, Object> data = new LinkedHashMap<>(utilisateurs.sansMotDePasse(u));
        data.put("message", "Un code de vérification à 6 chiffres a été envoyé à votre adresse e-mail.");
        return data;
    }

    @Transactional
    public Map<String, Object> verifierCode(VerifyCodeRequest req, HttpServletResponse response) {
        Utilisateur u = trouver(req.email());
        if (u.isActif()) throw new BusinessException("Ce compte est déjà vérifié.", HttpStatus.CONFLICT);
        validerCode(u.getCodeVerification(), req.code(), u.getCodeVerificationExpire(), "de vérification");
        u.setActif(true);
        u.setCodeVerification(null);
        u.setCodeVerificationExpire(null);
        users.save(u);
        cookies.authentifier(response, u);
        mail.bienvenue(u.getEmail(), u.getNom());
        audit.record("VERIFICATION_EMAIL", "Utilisateur", u.getId(), u.getEmail());
        Map<String, Object> data = new LinkedHashMap<>(utilisateurs.sansMotDePasse(u));
        data.put("message", "Compte activé avec succès.");
        return data;
    }

    @Transactional
    public Map<String, Object> renvoyerCode(EmailRequest req) {
        Utilisateur u = trouver(req.email());
        if (u.isActif()) throw new BusinessException("Ce compte est déjà vérifié.", HttpStatus.CONFLICT);
        envoyerCodeVerification(u);
        return Map.of("message", "Un nouveau code de vérification a été envoyé.");
    }

    @Transactional
    public Map<String, Object> login(String email, String password, HttpServletResponse response) {
        Utilisateur u = email == null ? null
                : users.findByEmail(email.trim().toLowerCase()).orElse(null);
        if (u == null) {
            throw new BusinessException("E-mail ou mot de passe erronés.", HttpStatus.UNAUTHORIZED);
        }
        if (!u.isActif()) {
            if (u.getCodeVerification() != null) {
                throw new BusinessException("Vérifiez votre adresse e-mail avec le code reçu avant de vous connecter.",
                        HttpStatus.FORBIDDEN);
            }
            throw new BusinessException("Compte désactivé, contactez l'administrateur.", HttpStatus.FORBIDDEN);
        }
        if (!encoder.matches(password == null ? "" : password, u.getPasswordHash())) {
            throw new BusinessException("E-mail ou mot de passe erronés.", HttpStatus.UNAUTHORIZED);
        }
        u.setDerniereConnexion(LocalDateTime.now());
        users.save(u);
        cookies.authentifier(response, u);
        audit.record("CONNEXION", "Utilisateur", u.getId(), u.getEmail());
        Map<String, Object> data = new LinkedHashMap<>(utilisateurs.sansMotDePasse(u));
        data.put("authentifie", true);
        return data;
    }

    @Transactional
    public Map<String, Object> motDePasseOublie(EmailRequest req, HttpServletResponse response) {
        Optional<Utilisateur> opt = users.findByEmail(req.email().trim().toLowerCase());
        if (opt.isPresent()) {
            Utilisateur u = opt.get();
            String code = genererCode();
            u.setCodeReset(code);
            u.setCodeResetExpire(LocalDateTime.now().plusMinutes(CODE_MINUTES));
            users.save(u);
            cookies.poserReset(response, jwt.generateResetToken(u.getEmail()));
            mail.reinitialisation(u.getEmail(), u.getNom(), code);
            audit.record("DEMANDE_RESET", "Utilisateur", u.getId(), u.getEmail());
        }
        return Map.of("message", "Si un compte existe pour cette adresse, un code de réinitialisation a été envoyé.");
    }

    @Transactional
    public Map<String, Object> reinitialiserMotDePasse(HttpServletRequest request,
                                                       HttpServletResponse response,
                                                       ResetPasswordRequest req) {
        String token = cookies.lire(request, CookieService.RESET);
        if (token == null) {
            throw new BusinessException("Demande de réinitialisation expirée. Veuillez recommencer.",
                    HttpStatus.UNAUTHORIZED);
        }
        String email;
        try {
            var claims = jwt.parse(token);
            if (!"reset".equals(claims.get("type", String.class))) throw new IllegalStateException();
            email = claims.getSubject();
        } catch (Exception ex) {
            throw new BusinessException("Demande de réinitialisation invalide. Veuillez recommencer.",
                    HttpStatus.UNAUTHORIZED);
        }
        Utilisateur u = trouver(email);
        validerCode(u.getCodeReset(), req.code(), u.getCodeResetExpire(), "de réinitialisation");
        u.setPasswordHash(encoder.encode(req.password()));
        u.setCodeReset(null);
        u.setCodeResetExpire(null);
        users.save(u);
        cookies.effacerReset(response);
        mail.motDePasseModifie(u.getEmail(), u.getNom());
        audit.record("REINITIALISATION", "Utilisateur", u.getId(), u.getEmail());
        return Map.of("message", "Votre mot de passe a été modifié avec succès.");
    }

    @Transactional
    public Map<String, Object> changerMotDePasse(HttpServletRequest request, ChangePasswordRequest req) {
        Utilisateur u = utilisateurConnecte(request);
        if (!encoder.matches(req.actuel(), u.getPasswordHash())) {
            throw new BusinessException("Le mot de passe actuel est incorrect.", HttpStatus.BAD_REQUEST);
        }
        verifierConfirmation(req.password(), req.confirmation());
        u.setPasswordHash(encoder.encode(req.password()));
        users.save(u);
        audit.record("CHANGEMENT_MOT_DE_PASSE", "Utilisateur", u.getId(), u.getEmail());
        return Map.of("message", "Votre mot de passe a été modifié avec succès.");
    }

    private static void verifierConfirmation(String password, String confirmation) {
        if (password == null || confirmation == null || !password.equals(confirmation)) {
            throw new BusinessException("Les deux mots de passe ne correspondent pas.", HttpStatus.BAD_REQUEST);
        }
    }

    private Utilisateur utilisateurConnecte(HttpServletRequest request) {
        String token = cookies.lire(request, CookieService.ACCESS);
        if (token == null) {
            String header = request.getHeader("Authorization");
            if (header != null && header.startsWith("Bearer ")) token = header.substring(7);
        }
        if (token != null) {
            try {
                var claims = jwt.parse(token);
                if ("access".equals(claims.get("type", String.class))) {
                    Optional<Utilisateur> u = users.findByEmail(claims.getSubject());
                    if (u.isPresent() && u.get().isActif()) return u.get();
                }
            } catch (Exception ignored) { /* session invalide */ }
        }
        throw new BusinessException("Vous devez être connecté pour changer votre mot de passe.", HttpStatus.UNAUTHORIZED);
    }

    public Map<String, Object> moi(HttpServletRequest request) {
        String token = cookies.lire(request, CookieService.ACCESS);
        if (token == null) {
            String header = request.getHeader("Authorization");
            if (header != null && header.startsWith("Bearer ")) token = header.substring(7);
        }
        if (token != null) {
            try {
                var claims = jwt.parse(token);
                if ("access".equals(claims.get("type", String.class))) {
                    Optional<Utilisateur> u = users.findByEmail(claims.getSubject());
                    if (u.isPresent() && u.get().isActif()) {
                        Map<String, Object> data = new LinkedHashMap<>(utilisateurs.sansMotDePasse(u.get()));
                        data.put("authentifie", true);
                        return data;
                    }
                }
            } catch (Exception ignored) { /* session non authentifiée */ }
        }
        return Map.of("authentifie", false);
    }

    /** Restreint une donnée sensible (ex. lien de suivi) aux administrateurs et responsables connectés. */
    public void exigerEquipe(HttpServletRequest request) {
        Object role = moi(request).get("role");
        if (!"ADMINISTRATEUR".equals(role) && !"RESPONSABLE".equals(role)) {
            throw new BusinessException("Accès réservé à l'équipe Madipafarm.", HttpStatus.FORBIDDEN);
        }
    }

    private void envoyerCodeVerification(Utilisateur u) {
        String code = genererCode();
        u.setCodeVerification(code);
        u.setCodeVerificationExpire(LocalDateTime.now().plusMinutes(CODE_MINUTES));
        users.save(u);
        mail.verification(u.getEmail(), u.getNom(), code);
    }

    private void validerCode(String attendu, String fourni, java.time.LocalDateTime expiration, String libelle) {
        if (attendu == null || expiration == null || expiration.isBefore(LocalDateTime.now())
                || !attendu.equals(fourni == null ? "" : fourni.trim())) {
            throw new BusinessException("Code " + libelle + " invalide ou expiré.", HttpStatus.BAD_REQUEST);
        }
    }

    private Utilisateur trouver(String email) {
        return users.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new BusinessException("Aucun compte trouvé pour cette adresse e-mail.",
                        HttpStatus.NOT_FOUND));
    }

    private static String genererCode() {
        return String.valueOf(100000 + RANDOM.nextInt(900000));
    }
}
