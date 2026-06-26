package com.openpaw.votify.repository;

import com.openpaw.votify.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MaterialRepository extends JpaRepository<Material, UUID> {

    String findUrlById(UUID id);

    @Query("SELECT m FROM Material m JOIN ProjectMaterial pm ON pm.materialId = m.id WHERE pm.projectId = :projectId")
    List<Material> findAllMaterialsByProjectId(@Param("projectId") UUID projectId);
}
