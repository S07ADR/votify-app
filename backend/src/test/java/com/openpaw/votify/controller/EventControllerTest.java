package com.openpaw.votify.controller;

import com.openpaw.votify.dto.AllowedVotersRequest;
import com.openpaw.votify.dto.CanVoteOwnProjectRequest;
import com.openpaw.votify.service.CategoryService;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.EventService;
import com.openpaw.votify.service.VotingSessionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class EventControllerTest {

    private EventController eventController;
    private VotingSessionService votingSessionService;

    @BeforeEach
    void setUp() {
        eventController = new EventController();
        votingSessionService = Mockito.mock(VotingSessionService.class);

        ReflectionTestUtils.setField(eventController, "eventService", Mockito.mock(EventService.class));
        ReflectionTestUtils.setField(eventController, "categoryService", Mockito.mock(CategoryService.class));
        ReflectionTestUtils.setField(eventController, "votingSessionService", votingSessionService);
        ReflectionTestUtils.setField(eventController, "eventParticipationService", Mockito.mock(EventParticipationService.class));
    }

    @Test
    void getCanVoteOwnProjectShouldReturnCurrentValue() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        when(votingSessionService.getCanVoteOwnProject(eventId, votingSessionId)).thenReturn(true);

        ResponseEntity<CanVoteOwnProjectRequest> response =
                eventController.getCanVoteOwnProject(eventId, votingSessionId);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().can_vote_own_project());
        verify(votingSessionService).getCanVoteOwnProject(eventId, votingSessionId);
    }

    @Test
    void updateCanVoteOwnProjectShouldReturnUpdatedValue() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        when(votingSessionService.updateCanVoteOwnProject(eventId, votingSessionId, false)).thenReturn(false);

        ResponseEntity<CanVoteOwnProjectRequest> response =
                eventController.updateCanVoteOwnProject(
                        eventId,
                        votingSessionId,
                        new CanVoteOwnProjectRequest(false)
                );

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertFalse(response.getBody().can_vote_own_project());
        verify(votingSessionService).updateCanVoteOwnProject(eventId, votingSessionId, false);
    }

    @Test
    void getAllowedVotersShouldReturnCurrentAllowedVoters() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        when(votingSessionService.getAllowedVoters(eventId, votingSessionId))
                .thenReturn(List.of("JUROR", "PUBLIC"));

        ResponseEntity<AllowedVotersRequest> response =
                eventController.getAllowedVoters(eventId, votingSessionId);

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(List.of("JUROR", "PUBLIC"), response.getBody().allowed_voters());
        verify(votingSessionService).getAllowedVoters(eventId, votingSessionId);
    }

    @Test
    void updateAllowedVotersShouldReturnUpdatedAllowedVoters() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        when(votingSessionService.updateAllowedVoters(eventId, votingSessionId, List.of("JUROR")))
                .thenReturn(List.of("JUROR"));

        ResponseEntity<AllowedVotersRequest> response =
                eventController.updateAllowedVoters(
                        eventId,
                        votingSessionId,
                        new AllowedVotersRequest(List.of("JUROR"))
                );

        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(List.of("JUROR"), response.getBody().allowed_voters());
        verify(votingSessionService).updateAllowedVoters(eventId, votingSessionId, List.of("JUROR"));
    }
}