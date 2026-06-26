package com.openpaw.votify.controller;

import com.openpaw.votify.dto.auth.LoginRequest;
import com.openpaw.votify.dto.auth.LoginResponse;
import com.openpaw.votify.dto.auth.RegisterRequest;
import com.openpaw.votify.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AuthControllerTest {

    private AuthService authService;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        authService = Mockito.mock(AuthService.class);
        authController = new AuthController(authService);
    }

    @Test
    void loginShouldReturnOkWithToken() {
        LoginRequest request = new LoginRequest("test@test.com", "1234");
        LoginResponse expected = new LoginResponse("mock-jwt-token");

        when(authService.login(request)).thenReturn(expected);

        ResponseEntity<LoginResponse> response = authController.login(request);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(expected, response.getBody());
        verify(authService).login(request);
    }

    @Test
    void registerShouldReturnCreatedWithToken() {
        RegisterRequest request = new RegisterRequest("Test User", "test@test.com", "1234");
        LoginResponse expected = new LoginResponse("mock-jwt-token");

        when(authService.register(request)).thenReturn(expected);

        ResponseEntity<LoginResponse> response = authController.register(request);

        assertEquals(201, response.getStatusCode().value());
        assertEquals(expected, response.getBody());
        verify(authService).register(request);
    }
}
