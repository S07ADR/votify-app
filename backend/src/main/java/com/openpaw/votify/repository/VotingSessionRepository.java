package com.openpaw.votify.repository;

import com.openpaw.votify.entity.VotingSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface VotingSessionRepository extends JpaRepository<VotingSession, UUID> {

    List<VotingSession> findAllByCategoryId(UUID categoryId);

    @Query("SELECT v.id FROM VotingSession v WHERE v.categoryId = :categoryId")
    List<UUID> findAllIdByCategoryId(@Param("categoryId") UUID categoryId);

    @Query("SELECT v.eventId FROM VotingSession v WHERE v.id = :id")
    UUID findEventIdById(@Param("id") UUID id);

    @Query("SELECT v.categoryId FROM VotingSession v WHERE v.id = :id")
    UUID findCategoryIdById(@Param("id") UUID id);
}
