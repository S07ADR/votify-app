package com.openpaw.votify.repository;

import com.openpaw.votify.entity.CategoryProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CategoryProjectRepository extends JpaRepository<CategoryProject, UUID> {

    List<CategoryProject> findAllByCategoryId(UUID categoryId);

    List<CategoryProject> findAllByProjectId(UUID projectId);

    @Query("SELECT cp.projectId FROM CategoryProject cp WHERE cp.categoryId = :categoryId")
    List<UUID> findAllProjectIdByCategoryId(@Param("categoryId") UUID categoryId);
}
