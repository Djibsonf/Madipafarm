package com.namoragroup.controller;

import com.namoragroup.service.CompteService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/** Espace du client connecté. */
@RestController
@RequestMapping("/api/compte")
public class CompteController {

    private final CompteService service;

    public CompteController(CompteService service) {
        this.service = service;
    }

    @GetMapping("/tableau-de-bord")
    public Map<String, Object> tableauDeBord(HttpServletRequest request) {
        return service.tableauDeBord(request);
    }
}
