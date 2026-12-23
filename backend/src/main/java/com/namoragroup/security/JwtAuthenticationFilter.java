package com.namoragroup.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

/** Charge l'utilisateur si un jeton valide est présent, sans jamais bloquer la requête. */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CookieService cookies;

    public JwtAuthenticationFilter(JwtService jwtService, CookieService cookies) {
        this.jwtService = jwtService;
        this.cookies = cookies;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String token = cookies.lire(request, CookieService.ACCESS);
        if (token == null) {
            String header = request.getHeader("Authorization");
            if (header != null && header.startsWith("Bearer ")) {
                token = header.substring(7);
            }
        }
        if (token != null) {
            try {
                var claims = jwtService.parse(token);
                if ("access".equals(claims.get("type", String.class))) {
                    Object raw = claims.get("roles");
                    List<SimpleGrantedAuthority> authorities = raw instanceof List<?> roles
                            ? roles.stream()
                            .<SimpleGrantedAuthority>map(r -> new SimpleGrantedAuthority("ROLE_" + r))
                            .toList()
                            : List.of();
                    var auth = new UsernamePasswordAuthenticationToken(claims.getSubject(), null, authorities);
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (Exception ignored) {
                // Sécurité inactive : une requête avec jeton invalide reste publique.
            }
        }
        chain.doFilter(request, response);
    }
}
