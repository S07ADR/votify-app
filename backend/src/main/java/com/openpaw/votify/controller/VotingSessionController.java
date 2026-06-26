package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.VotingSession;
import com.openpaw.votify.enums.EventStatus;
import com.openpaw.votify.enums.VotingSessionType;
import com.openpaw.votify.service.EventService;
import com.openpaw.votify.service.VotingSessionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/voting-sessions")
public class VotingSessionController {

    @Autowired
    private VotingSessionService votingSessionService;

    @Autowired
    private EventService eventService;

    @GetMapping
    public ResponseEntity<List<VotingSession>> getAllVotingSessions() {
        return ResponseEntity.ok(votingSessionService.getAllVotingSessions());
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<VotingSession>> getVotingSessionsByCategoryId(@PathVariable UUID categoryId) {
        return ResponseEntity.ok(votingSessionService.getVotingSessionsByCategoryId(categoryId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<VotingSession> getVotingSessionById(@PathVariable UUID id) {
        return ResponseEntity.ok(votingSessionService.getVotingSessionById(id));
    }

    @PostMapping
    public ResponseEntity<VotingSession> addVotingSession(@RequestBody VotingSession votingSession) {
        return ResponseEntity.status(201).body(votingSessionService.addVotingSession(votingSession));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VotingSession> modifyVotingSession(@PathVariable UUID id, @RequestBody VotingSession votingSession) {
        return ResponseEntity.ok(votingSessionService.modifyVotingSession(id, votingSession));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<VotingSession> removeVotingSession(@PathVariable UUID id) {
        return ResponseEntity.ok(votingSessionService.removeVotingSession(id));
    }

    private static final Set<EventStatus> ALLOWED_STATUSES = Set.of(
            EventStatus.PUBLISHED, EventStatus.REGISTERING, EventStatus.MODIFYING,
            EventStatus.ACTIVE, EventStatus.VOTING
    );

    @PatchMapping("/{id}/status")
    public ResponseEntity<VotingSession> updateStatus(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        VotingSession votingSession = votingSessionService.getVotingSessionById(id);
        Event event = eventService.findById(votingSessionService.findEventIdByVotingSessionId(id));
        if (!ALLOWED_STATUSES.contains(event.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Cannot modify voting session status when event is in state: " + event.getStatus());
        }
        votingSession.setVotingSessionType(VotingSessionType.valueOf(body.get("status")));
        return ResponseEntity.ok(votingSessionService.modifyVotingSession(id, votingSession));
    }
}
