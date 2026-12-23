package com.namoragroup.controller;

import com.namoragroup.dto.request.PhotoGalerieRequest;
import com.namoragroup.model.PhotoGalerie;
import com.namoragroup.model.enums.EtatPublication;
import com.namoragroup.service.GalerieService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/galerie")
public class GalerieController {

    private final GalerieService service;

    public GalerieController(GalerieService service) {
        this.service = service;
    }

    @GetMapping
    public List<PhotoGalerie> lister(@RequestParam(defaultValue = "false") boolean admin) {
        return admin ? service.findAll() : service.findPubliees();
    }

    @GetMapping("/{id}")
    public PhotoGalerie un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<List<PhotoGalerie>> ajouter(
            @RequestParam("files") List<MultipartFile> files,
            @Valid @ModelAttribute PhotoGalerieRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.ajouterPhotos(files, req));
    }

    @PutMapping("/{id}")
    public PhotoGalerie modifier(@PathVariable Long id, @Valid @RequestBody PhotoGalerieRequest req) {
        return service.modifier(id, req);
    }

    @PatchMapping("/{id}/publication")
    public PhotoGalerie publier(@PathVariable Long id, @RequestParam EtatPublication statut) {
        return service.publier(id, statut);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
