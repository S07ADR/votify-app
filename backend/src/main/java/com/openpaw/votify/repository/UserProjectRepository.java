package com.openpaw.votify.repository;

import com.openpaw.votify.entity.UserProject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserProjectRepository extends JpaRepository<UserProject, UUID> {

    @Query("SELECT up.projectId FROM UserProject up WHERE up.userId = :userId")
    List<UUID> findAllProjectIdByUserId(@Param("userId") UUID userId);

    List<UserProject> findAllByProjectId(UUID projectId);

    boolean existsByUserIdAndProjectId(UUID userId, UUID projectId);

    @Query("SELECT CASE WHEN COUNT(up) > 0 THEN true ELSE false END FROM UserProject up WHERE up.userId = :userId AND up.projectId IN :projectIds")
    boolean existsByUserIdAndProjectIdIn(@Param("userId") UUID userId, @Param("projectIds") List<UUID> projectIds);

    void deleteByUserIdAndProjectId(UUID userId, UUID projectId);
}
