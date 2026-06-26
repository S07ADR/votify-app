package com.openpaw.votify.repository;

import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.ProjectType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {

    List<Project> findAllByType(ProjectType type);

    @Query("SELECT p.eventId FROM Project p WHERE p.id = :id")
    UUID findEventIdById(@Param("id") UUID id);

    @Query("SELECT p.title FROM Project p WHERE p.id = :id")
    String findTitleById(@Param("id") UUID id);
}
