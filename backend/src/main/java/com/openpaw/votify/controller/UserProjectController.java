package com.openpaw.votify.controller;

import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.service.ProjectService;
import com.openpaw.votify.service.UserProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;


@RestController
@RequestMapping("/api/users")
public class UserProjectController {

    @Autowired
    private UserProjectService userProjectService;
    @Autowired
    private ProjectService projectService;

    @GetMapping("/{id}/projects")
    public ResponseEntity<List<Project>> getAllUserProjects(@PathVariable UUID id) {
        return ResponseEntity.ok(userProjectService.getAllUserProjectsByUserId(id).stream()
                .map(projectId -> projectService.getProjectById(projectId))
                .toList());
    }
}
