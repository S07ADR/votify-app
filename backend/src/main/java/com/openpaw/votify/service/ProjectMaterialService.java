package com.openpaw.votify.service;

import com.openpaw.votify.entity.ProjectMaterial;
import com.openpaw.votify.repository.ProjectMaterialRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class ProjectMaterialService {

    @Autowired
    private ProjectMaterialRepository projectMaterialRepository;


    public ProjectMaterial save(ProjectMaterial build) { return projectMaterialRepository.save(build); }

    public UUID findMaterialIdByProjectId(UUID projectId) {
        return projectMaterialRepository.findMaterialIdByProjectId(projectId);
    }

    public void deleteByMaterialId(UUID materialId) {
        projectMaterialRepository.deleteByMaterialId(materialId);
    }
}
