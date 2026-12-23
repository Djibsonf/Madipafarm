package com.namoragroup.controller;

import com.namoragroup.dto.request.AuthRequest;
import com.namoragroup.dto.request.ChangePasswordRequest;
import com.namoragroup.dto.request.EmailRequest;
import com.namoragroup.dto.request.ResetPasswordRequest;
import com.namoragroup.dto.request.VerifyCodeRequest;
import com.namoragroup.model.enums.RoleName;
import com.namoragroup.security.CookieService;
import com.namoragroup.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Authentification prête (JWT en cookies HttpOnly, aucun jeton dans le corps JSON).
 * Les routes métier restent publiques dans cette version.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;
    private final CookieService cookies;

    public AuthController(AuthService auth, CookieService cookies) {
        this.auth = auth;
        this.cookies = cookies;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody AuthRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(auth.register(req));
    }

    @PostMapping("/verify-code")
    public Map<String, Object> verifierCode(@Valid @RequestBody VerifyCodeRequest req,
                                            HttpServletResponse response) {
        return auth.verifierCode(req, response);
    }

    @PostMapping("/resend-code")
    public Map<String, Object> renvoyerCode(@Valid @RequestBody EmailRequest req) {
        return auth.renvoyerCode(req);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body, HttpServletResponse response) {
        return auth.login(body.getOrDefault("email", ""), body.getOrDefault("password", ""), response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        cookies.deconnecter(response);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> oublie(@Valid @RequestBody EmailRequest req, HttpServletResponse response) {
        return auth.motDePasseOublie(req, response);
    }

    @PostMapping("/reset-password")
    public Map<String, Object> reinitialiser(@Valid @RequestBody ResetPasswordRequest req,
                                             HttpServletRequest request, HttpServletResponse response) {
        return auth.reinitialiserMotDePasse(request, response, req);
    }

    @PostMapping("/change-password")
    public Map<String, Object> changerMotDePasse(@Valid @RequestBody ChangePasswordRequest req,
                                                 HttpServletRequest request) {
        return auth.changerMotDePasse(request, req);
    }

    @GetMapping("/me")
    public Map<String, Object> me(HttpServletRequest request) {
        return auth.moi(request);
    }

    @GetMapping("/roles")
    public RoleName[] roles() {
        return RoleName.values();
    }
}
