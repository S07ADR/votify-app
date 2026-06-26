package com.openpaw.votify.service;

import com.openpaw.votify.dto.auth.LoginRequest;
import com.openpaw.votify.dto.auth.LoginResponse;
import com.openpaw.votify.dto.auth.RegisterRequest;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.exception.DuplicateUserException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
@Service
public class AuthService {

    @Autowired
    private UserService userService;

    @Autowired
    private UserEventService userEventService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public LoginResponse login(LoginRequest request) {
        User user = userEventService.getByEmail(request.email());

        if (user == null) {
            throw new BadCredentialsException("Invalid email or password");
        }
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getEmail(), user.getId());
        return new LoginResponse(token);
    }

    public LoginResponse register(RegisterRequest request) {
        if (userEventService.getByEmail(request.email()) != null) {
            throw new DuplicateUserException("Email already registered");
        }

        User user = new User();
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userService.save(user);
        String token = jwtService.generateToken(savedUser.getEmail(), savedUser.getId());

        return new LoginResponse(token);
    }
}
