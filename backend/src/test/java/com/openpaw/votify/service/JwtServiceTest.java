package com.openpaw.votify.service;

import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;

class JwtServiceTest {

    private static final String SECRET = "this-is-a-very-long-secret-key-with-at-least-32-chars";
    private static final UUID USER_ID = UUID.fromString("11111111-1111-1111-1111-111111111111");

    @Test
    void generatedTokenShouldBeValid() {
        JwtService jwtService = new JwtService(SECRET, 60000);

        String token = jwtService.generateToken("test@test.com", USER_ID);

        assertTrue(jwtService.isTokenValid(token));
        assertEquals("test@test.com", jwtService.extractEmail(token));
        assertEquals(USER_ID, jwtService.extractUserId(token));
    }

    @Test
    void invalidTokenShouldReturnFalse() {
        JwtService jwtService = new JwtService(SECRET, 60000);

        boolean result = jwtService.isTokenValid("not-a-real-token");

        assertFalse(result);
    }

    @Test
    void expiredTokenShouldReturnFalse() {
        JwtService jwtService = new JwtService(SECRET, -1000);

        String token = jwtService.generateToken("test@test.com", USER_ID);

        assertFalse(jwtService.isTokenValid(token));
    }
}