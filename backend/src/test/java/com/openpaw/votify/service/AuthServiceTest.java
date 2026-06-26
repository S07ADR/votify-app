package com.openpaw.votify.service;

import com.openpaw.votify.dto.auth.LoginRequest;
import com.openpaw.votify.dto.auth.LoginResponse;
import com.openpaw.votify.dto.auth.RegisterRequest;
import com.openpaw.votify.exception.DuplicateUserException;
import com.openpaw.votify.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;

class AuthServiceTest {

    private UserService userService;
    private UserEventService userEventService;
    private JwtService jwtService;
    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        userService = Mockito.mock(UserService.class);
        userEventService = Mockito.mock(UserEventService.class);
        jwtService = Mockito.mock(JwtService.class);
        passwordEncoder = Mockito.mock(PasswordEncoder.class);

        authService = new AuthService();

        ReflectionTestUtils.setField(authService, "userService", userService);
        ReflectionTestUtils.setField(authService, "userEventService", userEventService);
        ReflectionTestUtils.setField(authService, "jwtService", jwtService);
        ReflectionTestUtils.setField(authService, "passwordEncoder", passwordEncoder);
    }

    @Test
    void loginShouldReturnTokenWhenCredentialsAreValid() {
        LoginRequest request = new LoginRequest("test@test.com", "1234");

        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("test@test.com");
        user.setPassword("$2a$10$hashedPassword");

        when(userEventService.getByEmail(request.email())).thenReturn(user);
        when(passwordEncoder.matches(request.password(), user.getPassword())).thenReturn(true);
        when(jwtService.generateToken(user.getEmail(), user.getId())).thenReturn("mock-jwt-token");

        LoginResponse response = authService.login(request);

        assertEquals("mock-jwt-token", response.token());
        verify(userEventService).getByEmail(request.email());
        verify(passwordEncoder).matches(request.password(), user.getPassword());
        verify(jwtService).generateToken(user.getEmail(), user.getId());
    }

    @Test
    void loginShouldThrowWhenEmailDoesNotExist() {
        LoginRequest request = new LoginRequest("missing@test.com", "1234");

        when(userEventService.getByEmail(request.email())).thenReturn(null);

        assertThrows(BadCredentialsException.class, () -> authService.login(request));

        verify(userEventService).getByEmail(request.email());
    }

    @Test
    void loginShouldThrowWhenPasswordIsWrong() {
        LoginRequest request = new LoginRequest("test@test.com", "wrong-password");

        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("test@test.com");
        user.setPassword("$2a$10$hashedPassword");

        when(userEventService.getByEmail(request.email())).thenReturn(user);
        when(passwordEncoder.matches(request.password(), user.getPassword())).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> authService.login(request));

        verify(userEventService).getByEmail(request.email());
        verify(passwordEncoder).matches(request.password(), user.getPassword());
    }

    @Test
    void registerShouldCreateUserAndReturnToken() {
        RegisterRequest request = new RegisterRequest("Test User", "test@test.com", "1234");

        User savedUser = new User();
        savedUser.setId(UUID.randomUUID());
        savedUser.setName("Test User");
        savedUser.setEmail("test@test.com");
        savedUser.setPassword("$2a$10$hashedPassword");

        when(userEventService.getByEmail(request.email())).thenReturn(null);
        when(passwordEncoder.encode(request.password())).thenReturn("$2a$10$hashedPassword");
        when(userService.save(any(User.class))).thenReturn(savedUser);
        when(jwtService.generateToken(savedUser.getEmail(), savedUser.getId())).thenReturn("mock-jwt-token");

        LoginResponse response = authService.register(request);

        assertEquals("mock-jwt-token", response.token());
        verify(userEventService).getByEmail(request.email());
        verify(passwordEncoder).encode(request.password());
        verify(userService).save(any(User.class));
        verify(jwtService).generateToken(savedUser.getEmail(), savedUser.getId());
    }

    @Test
    void registerShouldThrowWhenEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest("Test User", "test@test.com", "1234");

        User existingUser = new User();
        existingUser.setId(UUID.randomUUID());
        existingUser.setEmail("test@test.com");

        when(userEventService.getByEmail(request.email())).thenReturn(existingUser);

        assertThrows(DuplicateUserException.class, () -> authService.register(request));

        verify(userEventService).getByEmail(request.email());
    }
}