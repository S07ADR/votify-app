package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.UserEventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserEventController {

    @Autowired
    private UserEventService userEventService;

    @Autowired
    private EventParticipationService eventParticipationService;

    @GetMapping("/{id}/events")
    public ResponseEntity<List<Event>> getAllUserEvents(@PathVariable UUID id) {
        return ResponseEntity.ok(eventParticipationService.getAllUserEventDetails(id));
    }

    @GetMapping("/me/events")
    public ResponseEntity<List<Event>> getMyEvents() {
        UUID userId = userEventService.getCurrentUserId();
        return ResponseEntity.ok(eventParticipationService.getAllUserEventDetails(userId));
    }

    @GetMapping("/me/events/{eventId}/role")
    public ResponseEntity<RoleType> getCurrentUserRoleForEvent(@PathVariable UUID eventId) {
        return ResponseEntity.ok(userEventService.getCurrentUserRoleForEvent(eventId, 1));
    }

    @PutMapping("/{userId}/events/{eventId}/role")
    public ResponseEntity<Void> setUserRole(@PathVariable UUID userId, @PathVariable UUID eventId, @RequestBody Map<String, String> body) {
        RoleType role = RoleType.valueOf(body.get("role").toUpperCase());
        eventParticipationService.assignUserRoleInEvent(userId, eventId, role);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/me/events/{eventId}/projects")
    public ResponseEntity<List<Project>> getMyProjectsForEvent(@PathVariable UUID eventId) {
        return ResponseEntity.ok(eventParticipationService.getCurrentUserProjectsForEvent(eventId));
    }

    @GetMapping("/events/{eventId}/jurors")
    public ResponseEntity<List<User>> getAllJurorsForEvent(@PathVariable UUID eventId) {
        return ResponseEntity.ok(userEventService.getAllJurorsForEvent(eventId));
    }

    @DeleteMapping("/events/{eventId}/jurors/{userId}")
    public ResponseEntity<User> deleteJurorFromEvent(@PathVariable UUID eventId, @PathVariable UUID userId) {
        return ResponseEntity.ok(userEventService.deleteJurorByEvent(eventId, userId));
    }
}