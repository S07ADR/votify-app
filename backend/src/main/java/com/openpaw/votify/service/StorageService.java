package com.openpaw.votify.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.openpaw.votify.entity.Material;
import com.openpaw.votify.entity.ProjectMaterial;
import com.openpaw.votify.enums.MaterialType;

import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

@Service
public class StorageService {

    @Autowired
    private S3Client s3Client;

    @Autowired
    private MaterialService materialService;

    @Autowired
    private ProjectMaterialService projectMaterialService;

    @Autowired
    private UserService userService;

    @Transactional
    public String upload(MultipartFile file, String bucketName, UUID id, int type) throws IOException {
        String key = UUID.randomUUID() + "_" + file.getOriginalFilename();

        PutObjectRequest request = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(key)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(request, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));

        String url = String.format("https://kzsmvfrjjjulmtlqcmlp.storage.supabase.co/storage/v1/object/public/%s/%s",
                bucketName, key);

        String contentType = file.getContentType() != null ? file.getContentType() : "";
        MaterialType materialType = MaterialType.OTHER;
        if (contentType.startsWith("image/")) {
            materialType = MaterialType.IMAGE;
        } else if (contentType.startsWith("video/")) {
            materialType = MaterialType.VIDEO;
        } else if (contentType.startsWith("application/pdf") || contentType.startsWith("text/")) {
            materialType = MaterialType.DOCUMENT;
        }

        Material material = materialService.save(Material.builder().createdAt(LocalDateTime.now()).uploadedAt(LocalDateTime.now()).url(url).name(file.getOriginalFilename()).fileType(materialType).build());

        //This is very sloppy I'm sorry
        //Type 1 if id is projectId, type 2 if id is userId
        if (type == 1) {
            projectMaterialService.save(ProjectMaterial.builder().projectId(id).materialId(material.getId()).build());
        } else {
            userService.updateUser(url, id);
        }

        return url;
    }

    @Transactional
    public void deleteMaterial(UUID materialId) {
        Material material = materialService.findById(materialId);
        String url = material.getUrl();
        // URL format: …/object/public/{bucket}/{key}
        String[] parts = url.split("/object/public/")[1].split("/", 2);
        String bucket = parts[0];
        String key = parts[1];

        s3Client.deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(key).build());
        projectMaterialService.deleteByMaterialId(materialId);
        materialService.deleteById(materialId);
    }

    public List<Material> retrieveMaterials(UUID projectId) {
        return materialService.findAllMaterialsByProjectId(projectId);
    }

    public String retrieveAvatar(UUID userId) {
        return userService.findUrlById(userId);
    }
}
