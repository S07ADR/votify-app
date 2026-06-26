package com.openpaw.votify.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.openpaw.votify.entity.Category;

@Repository
public interface CategoryRepository extends JpaRepository<Category, UUID> {

    @Query("SELECT c.id FROM Category c WHERE c.eventId = :eventId")
    List<UUID> findAllIdByEventId(@Param("eventId") UUID eventId);

    List<Category> findAllByEventId(UUID eventId);
}
