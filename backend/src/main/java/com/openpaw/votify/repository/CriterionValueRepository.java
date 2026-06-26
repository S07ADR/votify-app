package com.openpaw.votify.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.openpaw.votify.entity.CriterionValue;

@Repository
public interface CriterionValueRepository extends JpaRepository<CriterionValue, UUID> {

    public List<CriterionValue> findAllByVoteId(UUID voteId);

    @Query(value = "SELECT SUM(cv.numeric_value * c.weight) "
            + "FROM criterion_values cv "
            + "JOIN criteria c ON cv.criterion_id = c.id "
            + "WHERE cv.vote_id = :voteId",
            nativeQuery = true)
    Double calculateVoteScore(@Param("voteId") UUID voteId);
}
