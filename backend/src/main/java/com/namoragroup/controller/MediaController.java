package com.namoragroup.controller;

import com.namoragroup.service.StorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/medias")
public class MediaController {

    private final StorageService storage;

    public MediaController(StorageService storage) {
        this.storage = storage;
    }

    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> image(@RequestParam("file") MultipartFile file) {
        StorageService.ImageResult result = storage.storeWebp(file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("url", result.url(), "miniatureUrl", result.miniatureUrl()));
    }
}
