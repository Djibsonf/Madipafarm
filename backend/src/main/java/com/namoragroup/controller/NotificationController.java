package com.namoragroup.controller;

import com.namoragroup.model.Notification;
import com.namoragroup.service.NotificationService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public List<Notification> lister(@RequestParam(defaultValue = "false") boolean nonLues) {
        return nonLues ? service.findNonLues() : service.findAll();
    }

    @GetMapping("/compte")
    public Map<String, Long> compte() {
        return Map.of("nonLues", service.countNonLues());
    }

    @PatchMapping("/{id}/lue")
    public Notification marquerLue(@PathVariable Long id) {
        return service.marquerLue(id);
    }

    @PatchMapping("/tout-lire")
    public Map<String, Integer> toutLire() {
        return Map.of("misesAJour", service.toutMarquerLue());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
