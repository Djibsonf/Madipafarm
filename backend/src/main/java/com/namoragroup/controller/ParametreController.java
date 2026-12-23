package com.namoragroup.controller;

import com.namoragroup.dto.request.ParametresRequest;
import com.namoragroup.model.Parametres;
import com.namoragroup.service.ParametresService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/parametres")
public class ParametreController {

    private final ParametresService service;

    public ParametreController(ParametresService service) {
        this.service = service;
    }

    @GetMapping
    public Parametres get() {
        return service.get();
    }

    @PutMapping
    public Parametres modifier(@RequestBody ParametresRequest req) {
        return service.modifier(req);
    }

    @PatchMapping(value = "/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Parametres logo(@RequestParam("file") MultipartFile file) {
        return service.changerLogo(file);
    }
}
