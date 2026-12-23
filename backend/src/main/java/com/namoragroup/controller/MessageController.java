package com.namoragroup.controller;

import com.namoragroup.model.MessageContact;
import com.namoragroup.service.MessageService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService service;

    public MessageController(MessageService service) {
        this.service = service;
    }

    @GetMapping
    public List<MessageContact> lister() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public MessageContact un(@PathVariable Long id) {
        return service.findById(id);
    }

    @PatchMapping("/{id}/traitement")
    public MessageContact traiter(@PathVariable Long id, @RequestParam boolean traite) {
        return service.traiter(id, traite);
    }

    @PatchMapping("/{id}/archivage")
    public MessageContact archiver(@PathVariable Long id, @RequestParam boolean archive) {
        return service.archiver(id, archive);
    }

    @PatchMapping("/{id}/observations")
    public MessageContact observer(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.observer(id, body.get("observations"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
