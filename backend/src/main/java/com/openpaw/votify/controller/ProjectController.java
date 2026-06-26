package com.openpaw.votify.controller;

import com.openpaw.votify.dto.ProjectPayload;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.projectEntity.FieldProject;
import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.HackathonProject;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.ProjectService;
import com.openpaw.votify.service.UserProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @Autowired
    private UserProjectService userProjectService;

    @Autowired
    private EventParticipationService eventParticipationService;

    @GetMapping
    public ResponseEntity<List<Project>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @GetMapping("/generic")
    public ResponseEntity<List<GenericProject>> getAllGenericProjects() {
        return ResponseEntity.ok(projectService.getAllGenericProjects());
    }

    @GetMapping("/field")
    public ResponseEntity<List<FieldProject>> getAllFieldProjects() {
        return ResponseEntity.ok(projectService.getAllFieldProjects());
    }

    @GetMapping("/hackathon")
    public ResponseEntity<List<HackathonProject>> getAllHackathonProjects() {
        return ResponseEntity.ok(projectService.getAllHackathonProjects());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Project> getProjectById(@PathVariable UUID id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @PostMapping
    public ResponseEntity<Project> addProject(@RequestBody ProjectPayload payload) {
        return ResponseEntity.status(201).body(eventParticipationService.addProject(payload));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Project> modifyProject(@PathVariable UUID id, @RequestBody ProjectPayload payload) {
        return ResponseEntity.ok(projectService.modifyProject(id, payload));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Project> removeProject(@PathVariable UUID id) {
        return ResponseEntity.ok(projectService.removeProject(id));
    }

    @GetMapping("/{id}/members")
    public ResponseEntity<List<User>> getProjectMembers(@PathVariable UUID id) {
        return ResponseEntity.ok(userProjectService.getProjectMembers(id));
    }

    @GetMapping("/{id}/eligible-members")
    public ResponseEntity<List<User>> getEligibleProjectMembers(@PathVariable UUID id) {
        return ResponseEntity.ok(eventParticipationService.getEligibleProjectMembers(id));
    }

    @PostMapping("/{id}/members/{userId}")
    public ResponseEntity<Void> addProjectMember(@PathVariable UUID id, @PathVariable UUID userId) {
        eventParticipationService.addProjectMember(id, userId);
        return ResponseEntity.status(201).build();
    }

    @DeleteMapping("/{id}/members/{userId}")
    public ResponseEntity<Void> removeProjectMember(@PathVariable UUID id, @PathVariable UUID userId) {
        userProjectService.removeMember(id, userId);
        return ResponseEntity.noContent().build();
    }
}
