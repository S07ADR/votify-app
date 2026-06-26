package com.openpaw.votify.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.openpaw.votify.entity.ProjectMaterial;

@Repository
public interface ProjectMaterialRepository extends JpaRepository<ProjectMaterial, UUID> {

    UUID findMaterialIdByProjectId(UUID projectId);

    @Transactional
    void deleteByMaterialId(UUID materialId);
}
