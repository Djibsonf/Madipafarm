package com.namoragroup.security;

import com.namoragroup.model.Utilisateur;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** Stocke les jetons (access, refresh, reset) dans des cookies HttpOnly inaccessibles au JS. */
@Service
public class CookieService {

    public static final String ACCESS = "mf_access_token";
    public static final String REFRESH = "mf_refresh_token";
    public static final String RESET = "mf_reset_token";

    private final JwtService jwt;
    private final boolean secure;
    private final String sameSite;

    public CookieService(JwtService jwt,
                         @Value("${app.cookie.secure:false}") boolean secure,
                         @Value("${app.cookie.same-site:Lax}") String sameSite) {
        this.jwt = jwt;
        this.secure = secure;
        this.sameSite = sameSite;
    }

    public void authentifier(HttpServletResponse response, Utilisateur u) {
        ecrire(response, ACCESS, jwt.generateAccessToken(u.getId(), u.getEmail(), u.getRole()),
                (int) (jwt.getAccessExpirationMs() / 1000));
        ecrire(response, REFRESH, jwt.generateRefreshToken(u.getEmail()),
                (int) (jwt.getRefreshExpirationMs() / 1000));
    }

    public void poserReset(HttpServletResponse response, String token) {
        ecrire(response, RESET, token, (int) (jwt.getResetExpirationMs() / 1000));
    }

    public void deconnecter(HttpServletResponse response) {
        effacer(response, ACCESS);
        effacer(response, REFRESH);
        effacer(response, RESET);
    }

    public void effacerReset(HttpServletResponse response) {
        effacer(response, RESET);
    }

    public String lire(HttpServletRequest request, String nom) {
        if (request.getCookies() == null) return null;
        for (Cookie c : request.getCookies()) {
            if (nom.equals(c.getName()) && c.getValue() != null && !c.getValue().isBlank()) {
                return c.getValue();
            }
        }
        return null;
    }

    private void ecrire(HttpServletResponse response, String nom, String valeur, int secondes) {
        Cookie c = new Cookie(nom, valeur);
        c.setHttpOnly(true);
        c.setSecure(secure);
        c.setPath("/");
        c.setMaxAge(secondes);
        c.setAttribute("SameSite", sameSite);
        response.addCookie(c);
    }

    private void effacer(HttpServletResponse response, String nom) {
        ecrire(response, nom, "", 0);
    }
}
