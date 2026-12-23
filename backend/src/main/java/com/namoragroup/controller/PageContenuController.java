package com.namoragroup.controller;

import com.namoragroup.dto.request.PageContenuRequest;
import com.namoragroup.model.PageContenu;
import com.namoragroup.service.PageContenuService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pages")
public class PageContenuController {

    private final PageContenuService service;

    public PageContenuController(PageContenuService service) {
        this.service = service;
    }

    @GetMapping
    public List<PageContenu> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? service.findAll() : service.findPubliees();
    }

    @GetMapping("/cle/{cle}")
    public PageContenu parCle(@PathVariable String cle) {
        return service.findByCle(cle)
                .orElseThrow(() -> new com.namoragroup.exception.ResourceNotFoundException("Page introuvable."));
    }

    @GetMapping("/{id}")
    public PageContenu un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping("/cle/{cle}")
    public ResponseEntity<PageContenu> creer(@PathVariable String cle, @Valid @RequestBody PageContenuRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.creer(cle, req));
    }

    @PutMapping("/cle/{cle}")
    public PageContenu modifierParCle(@PathVariable String cle, @Valid @RequestBody PageContenuRequest req) {
        return service.modifierParCle(cle, req);
    }

    @PutMapping("/{id}")
    public PageContenu modifier(@PathVariable Long id, @Valid @RequestBody PageContenuRequest req) {
        return service.modifier(id, req);
    }
}
