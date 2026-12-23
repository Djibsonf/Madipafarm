package com.namoragroup.controller;

import com.namoragroup.model.JournalActivite;
import com.namoragroup.repository.JournalActiviteRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/journal")
public class AuditController {

    private final JournalActiviteRepository repository;

    public AuditController(JournalActiviteRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<JournalActivite> lister(@RequestParam(required = false) String recherche) {
        if (recherche != null && !recherche.isBlank()) {
            return repository.findByActionIgnoreCaseContainingOrEntiteIgnoreCaseContainingOrderByCreatedAtDesc(
                    recherche, recherche);
        }
        return repository.findTop100ByOrderByCreatedAtDesc();
    }
}
