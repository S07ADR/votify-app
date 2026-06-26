package com.openpaw.votify.controller;

import com.openpaw.votify.dto.FullVoteDto;
import com.openpaw.votify.dto.VoteRequest;
import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.entity.voteEntity.GenericVote;
import com.openpaw.votify.entity.voteEntity.Vote;
import com.openpaw.votify.entity.VoteResponse;
import com.openpaw.votify.enums.StrategyType;
import com.openpaw.votify.service.CriterionValueService;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.VoteService;
import com.openpaw.votify.utils.ModifyObject;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
public class VoteController {

    @Autowired
    private VoteService voteService;

    @Autowired
    private CriterionValueService criterionValueService;

    @Autowired
    private EventParticipationService eventParticipationService;

    @GetMapping("/api/votes/anonymous")
    public ResponseEntity<List<AnonymousVote>> getAllAnonymousVotes() {
        return ResponseEntity.ok(voteService.getAllAnonymousVotes());
    }

    @GetMapping("/api/votes/generic")
    public ResponseEntity<List<GenericVote>> getAllGenericVotes() {
        return ResponseEntity.ok(voteService.getAllGenericVotes());
    }

    @GetMapping("/api/votes/full")
    public ResponseEntity<List<FullVoteDto>> getAllVotes() {
        return ResponseEntity.ok(voteService.getAllFullVotes());
    }

    @GetMapping("/api/events/{eventId}/votes/full")
    public ResponseEntity<List<FullVoteDto>> getVotesByEvent(@PathVariable UUID eventId) {
        return ResponseEntity.ok(voteService.getAllFullVotesByEvent(eventId));
    }

    @PostMapping("/api/votes")
    public ResponseEntity<Vote> addVote(@RequestBody Vote vote) {
        return ResponseEntity.status(201).body(voteService.addVote(vote, voteService.existsByUserIdAndCategoryId(vote), StrategyType.COUNT));
    }

    @PostMapping("/api/vote")
    public ResponseEntity<VoteResponse> addVoteWithCriteria(@RequestBody VoteRequest request) {
        UUID userId = (UUID) SecurityContextHolder.getContext().getAuthentication().getDetails();
        return ResponseEntity.status(201).body(eventParticipationService.addVoteWithCriteria(request, userId));
    }

    @DeleteMapping("/api/votes/{id}")
    public ResponseEntity<Vote> removeVote(@PathVariable UUID id) {
        return ResponseEntity.ok(voteService.removeVote(id));
    }

    @GetMapping("/api/votes/{id}/score")
    public ResponseEntity<Double> getVoteScore(@PathVariable UUID id) {
        return ResponseEntity.ok(criterionValueService.getVoteScore(id));
    }

    @GetMapping("/api/projects/{projectId}/sessions/{votingSessionId}/score")
    public ResponseEntity<Double> getProjectFinalScore(@PathVariable UUID projectId, @PathVariable UUID votingSessionId) {
        return ResponseEntity.ok(voteService.getProjectFinalScore(projectId, votingSessionId));
    }

    @PostMapping("/api/votes/modify-one-vote-only")
    public void modifySingleVoteRestriction(@RequestBody ModifyObject enable) {
        voteService.setLimitOneVotePerCategory(!enable.getEnable());
    }
}
