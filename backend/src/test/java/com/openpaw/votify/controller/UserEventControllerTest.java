package com.openpaw.votify.controller;

import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.UserEventService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserEventControllerTest {

    private UserEventService userEventService;
    private UserEventController userEventController;

    @BeforeEach
    void setUp() {
        userEventService = Mockito.mock(UserEventService.class);
        userEventController = new UserEventController();

        ReflectionTestUtils.setField(userEventController, "userEventService", userEventService);
        ReflectionTestUtils.setField(userEventController, "eventParticipationService", Mockito.mock(EventParticipationService.class));
    }

    @Test
    void getCurrentUserRoleForEventShouldReturnOkWithRole() {
        UUID eventId = UUID.randomUUID();

        when(userEventService.getCurrentUserRoleForEvent(eventId, 1)).thenReturn(RoleType.JUROR);

        ResponseEntity<RoleType> response = userEventController.getCurrentUserRoleForEvent(eventId);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(RoleType.JUROR, response.getBody());
        verify(userEventService).getCurrentUserRoleForEvent(eventId, 1);
    }
}
