package com.openpaw.votify.repository;

import com.openpaw.votify.entity.voteEntity.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface VoteRepository extends JpaRepository<Vote, UUID> {

    boolean existsByUserIdAndVotingSessionId(UUID userId, UUID votingSessionId);

    List<Vote> findAllByProjectIdAndVotingSessionId(UUID projectId, UUID votingSessionId);

    @Query("SELECT v.votingSessionId FROM Vote v WHERE v.id = :voteId")
    UUID findVotingSessionIdById(@Param("voteId") UUID voteId);

    @Query("SELECT v FROM Vote v WHERE v.votingSessionId IN (SELECT vs.id FROM VotingSession vs WHERE vs.eventId = :eventId)")
    List<Vote> findAllByEventId(@Param("eventId") UUID eventId);
}
