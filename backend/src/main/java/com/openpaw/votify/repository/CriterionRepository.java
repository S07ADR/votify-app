package com.openpaw.votify.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.openpaw.votify.entity.Criterion;

@Repository
public interface CriterionRepository extends JpaRepository<Criterion, UUID> {

    List<Criterion> findAllByScaleId(UUID scaleId);

    void deleteAllByScaleId(UUID scaleId);

    @Query("SELECT c.weight FROM Criterion c WHERE c.id = :id")
    Double findWeightById(@Param("id") UUID id);
}
