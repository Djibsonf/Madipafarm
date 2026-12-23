package com.namoragroup.service;

import com.namoragroup.model.JournalActivite;
import com.namoragroup.repository.JournalActiviteRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final JournalActiviteRepository repository;

    public AuditService(JournalActiviteRepository repository) {
        this.repository = repository;
    }

    public void record(String action, String entite, Object entiteId, String details) {
        record(action, entite, entiteId, details, null);
    }

    public void record(String action, String entite, Object entiteId, String details, HttpServletRequest request) {
        JournalActivite entry = new JournalActivite();
        entry.setActeur(acteur());
        entry.setAction(action);
        entry.setEntite(entite);
        entry.setEntiteId(entiteId == null ? null : String.valueOf(entiteId));
        entry.setDetails(details);
        entry.setAdresseIp(request == null ? null : request.getRemoteAddr());
        repository.save(entry);
    }

    private String acteur() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            return auth.getName();
        }
        return "Système";
    }
}
