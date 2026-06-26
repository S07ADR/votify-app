package com.openpaw.votify.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.openpaw.votify.dto.UpdateUserRequest;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(UUID id) {
        return userRepository.findById(id).orElseThrow();
    }

    public String updateUser(String url, UUID userId) {
        User user = userRepository.findById(userId).orElseThrow();
        userRepository.save(User.builder()
                .id(userId)
                .email(user.getEmail())
                .name(user.getName())
                .createdAt(user.getCreatedAt())
                .avatarUrl(url)
                .build());
        return url;
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    public Map<UUID, User> getUsersByIds(List<UUID> userIds) {
        return userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, user -> user));
    }

    public User updateMe(UUID userId, UpdateUserRequest req) {
        User user = userRepository.findById(userId).orElseThrow();

        if (req.name() != null && !req.name().isBlank()) {
            user.setName(req.name());
        }

        if (req.email() != null && !req.email().isBlank()) {
            user.setEmail(req.email());
        }

        if (req.newPassword() != null && !req.newPassword().isBlank()) {
            if (req.currentPassword() == null || !passwordEncoder.matches(req.currentPassword(), user.getPassword())) {
                throw new BadCredentialsException("Current password is incorrect");
            }
            user.setPassword(passwordEncoder.encode(req.newPassword()));
        }

        return userRepository.save(user);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public String findUrlById(UUID id) {
        return userRepository.findUrlById(id);
    }
}
