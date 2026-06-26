package com.openpaw.votify.service;

import com.openpaw.votify.entity.Material;
import com.openpaw.votify.repository.MaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class MaterialService {

    @Autowired
    private MaterialRepository materialRepository;

    public Material save(Material material) {
        return materialRepository.save(material);
    }

    public String findUrlById(UUID materialId) {
        return materialRepository.findUrlById(materialId);
    }

    public List<Material> findAllMaterialsByProjectId(UUID projectId) {
        return materialRepository.findAllMaterialsByProjectId(projectId);
    }

    public Material findById(UUID materialId) {
        return materialRepository.findById(materialId).orElseThrow();
    }

    public void deleteById(UUID materialId) {
        materialRepository.deleteById(materialId);
    }
}
