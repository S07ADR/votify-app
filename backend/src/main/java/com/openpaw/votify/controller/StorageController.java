package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Material;
import com.openpaw.votify.service.StorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("api/storage")
public class StorageController {

    @Autowired
    private StorageService storageService;

    @PostMapping("/upload/project-materials/{projectId}")
    public ResponseEntity<String> uploadProjectMaterial(@RequestBody MultipartFile file, @PathVariable UUID projectId) throws IOException {
        return ResponseEntity.status(201).body(storageService.upload(file, "project_files", projectId, 1));
    }

    @PostMapping("/upload/avatars/{userId}")
    public ResponseEntity<String> uploadAvatar(@RequestBody MultipartFile file, @PathVariable UUID userId) throws IOException {
        return ResponseEntity.status(201).body(storageService.upload(file, "avatars", userId, 2));
    }

    @DeleteMapping("/project-materials/{materialId}")
    public ResponseEntity<Void> deleteProjectMaterial(@PathVariable UUID materialId) {
        storageService.deleteMaterial(materialId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/project-materials/{projectId}")
    public ResponseEntity<List<Material>> getProjectMaterials(@PathVariable UUID projectId) {
        return ResponseEntity.ok(storageService.retrieveMaterials(projectId));
    }

    @GetMapping("/avatars/{userId}")
    public ResponseEntity<String> getAvatar(@PathVariable UUID userId) {
        return ResponseEntity.ok(storageService.retrieveAvatar(userId));
    }
}
