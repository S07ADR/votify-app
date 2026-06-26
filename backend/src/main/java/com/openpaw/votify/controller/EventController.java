package com.openpaw.votify.controller;

import com.openpaw.votify.dto.AllowedVotersRequest;
import com.openpaw.votify.dto.CanVoteOwnProjectRequest;
import com.openpaw.votify.entity.Category;
import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.eventState.*;
import com.openpaw.votify.service.CategoryProjectService;
import com.openpaw.votify.service.CategoryService;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.EventService;
import com.openpaw.votify.service.UserEventService;
import com.openpaw.votify.service.UserService;
import com.openpaw.votify.service.VotingSessionService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("api/events")
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private EventParticipationService eventParticipationService;

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private VotingSessionService votingSessionService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserEventService userEventService;

    @Autowired
    private CategoryProjectService categoryProjectService;

    @GetMapping
    public ResponseEntity<List<Event>> getAllEvents() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UUID userId = null;
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getPrincipal())) {
            User user = userService.findByEmail(auth.getName()).orElse(null);
            if (user != null) userId = user.getId();
        }
        return ResponseEntity.ok(eventService.findAllVisible(userId));
    }

    @GetMapping("/{id}/autovote")
    public ResponseEntity<Boolean> getAutovote(@PathVariable UUID id) {
        return ResponseEntity.ok(eventService.getAutovote(id));
    }

    @PatchMapping("/{id}/publish")
    public ResponseEntity<Event> publishEvent(@PathVariable UUID id, UUID votingSessionId, UUID scaleId) {
        return ResponseEntity.ok(eventParticipationService.publishEvent(id, votingSessionId, scaleId));
    }

    @PatchMapping("/{id}/update")
    public ResponseEntity<Event> updateStatus(@PathVariable UUID id) {
        Event event = eventService.findById(id);
        event.update();
        return ResponseEntity.ok(eventService.save(event));
    }

    @PatchMapping("/{id}/revert")
    public ResponseEntity<Event> revertStatus(@PathVariable UUID id) {
        Event event = eventService.findById(id);
        event.revert();
        return ResponseEntity.ok(eventService.save(event));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable UUID id) {
        return ResponseEntity.ok(eventService.findById(id));
    }

    @GetMapping("/{id}/participants/count")
    public ResponseEntity<Long> getParticipantCount(@PathVariable UUID id) {
        return ResponseEntity.ok(userEventService.countParticipants(id));
    }

    @GetMapping("/{id}/projects/count")
    public ResponseEntity<Long> getProjectCount(@PathVariable UUID id) {
        List<Category> categories = categoryService.getCategoriesByEventId(id);
        long total = categories.stream()
                .mapToLong(c -> categoryProjectService.getProjectsByCategoryId(c.getId()).size())
                .sum();
        return ResponseEntity.ok(total);
    }

    @GetMapping("/{id}/categories")
    public ResponseEntity<List<Category>> getCategoriesByEvent(@PathVariable UUID id) {
        return ResponseEntity.ok(categoryService.getCategoriesByEventId(id));
    }

    @PostMapping
    public ResponseEntity<Event> addEvent(@RequestBody Event event) {
        return ResponseEntity.status(201).body(eventParticipationService.addEvent(event));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> modifyEvent(@PathVariable UUID id, @RequestBody Event event) {
        return ResponseEntity.status(201).body(eventService.update(id, event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Event> deleteEvent(@PathVariable UUID id) {
        return ResponseEntity.status(201).body(eventService.delete(id));
    }

    @GetMapping("/{eventId}/voting_session/{votingSessionId}/can_vote_own_project")
    public ResponseEntity<CanVoteOwnProjectRequest> getCanVoteOwnProject(@PathVariable UUID eventId, @PathVariable UUID votingSessionId) {
        return ResponseEntity.ok(new CanVoteOwnProjectRequest(votingSessionService.getCanVoteOwnProject(eventId, votingSessionId)));
    }

    @PutMapping("/{eventId}/voting_session/{votingSessionId}/can_vote_own_project")
    public ResponseEntity<CanVoteOwnProjectRequest> updateCanVoteOwnProject(@PathVariable UUID eventId, @PathVariable UUID votingSessionId, @RequestBody CanVoteOwnProjectRequest request) {
        Boolean canVoteOwnProject = request.can_vote_own_project();
        return ResponseEntity.ok(new CanVoteOwnProjectRequest(votingSessionService.updateCanVoteOwnProject(eventId, votingSessionId, canVoteOwnProject)));
    }

    @GetMapping("/{eventId}/voting_session/{votingSessionId}/allowed_voters")
    public ResponseEntity<AllowedVotersRequest> getAllowedVoters(@PathVariable UUID eventId, @PathVariable UUID votingSessionId) {
        return ResponseEntity.ok(new AllowedVotersRequest(votingSessionService.getAllowedVoters(eventId, votingSessionId)));
    }

    @PutMapping("/{eventId}/voting_session/{votingSessionId}/allowed_voters")
    public ResponseEntity<AllowedVotersRequest> updateAllowedVoters(@PathVariable UUID eventId, @PathVariable UUID votingSessionId, @RequestBody AllowedVotersRequest request) {
        return ResponseEntity.ok(new AllowedVotersRequest(votingSessionService.updateAllowedVoters(eventId, votingSessionId, request.allowed_voters())));
    }
}
