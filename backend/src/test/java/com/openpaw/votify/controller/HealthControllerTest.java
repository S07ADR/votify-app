package com.openpaw.votify.controller;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class HealthControllerTest {

    @Test
    void healthReturnsOk() {
        HealthController controller = new HealthController();

        String result = controller.health();

        assertEquals("ok", result);
    }
}
