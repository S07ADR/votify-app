package com.openpaw.votify.controller;

import com.openpaw.votify.dto.UpdateUserRequest;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable UUID id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PatchMapping("/me")
    public ResponseEntity<User> updateMe(@Valid @RequestBody UpdateUserRequest request) {
        UUID userId = (UUID) SecurityContextHolder.getContext().getAuthentication().getDetails();
        return ResponseEntity.ok(userService.updateMe(userId, request));
    }
}
