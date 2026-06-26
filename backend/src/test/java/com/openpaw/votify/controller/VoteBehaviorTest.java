package com.openpaw.votify.controller;

import com.openpaw.votify.dto.VoteRequest;
import com.openpaw.votify.entity.VoteResponse;
import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.service.EventParticipationService;
import com.openpaw.votify.service.VoteService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class VoteControllerTest {

    private VoteController voteController;
    private VoteService voteService;
    private EventParticipationService eventParticipationService;

    @BeforeEach
    void setUp() {
        voteController = new VoteController();
        voteService = Mockito.mock(VoteService.class);
        eventParticipationService = Mockito.mock(EventParticipationService.class);

        ReflectionTestUtils.setField(voteController, "voteService", voteService);
        ReflectionTestUtils.setField(voteController, "eventParticipationService", eventParticipationService);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void addVoteWithCriteriaShouldReturnForbiddenWhenSelfVoteIsDisabled() {
        UUID userId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        setCurrentUser(userId);

        VoteRequest request = new VoteRequest();
        request.setProjectId(projectId);
        request.setVotingSessionId(votingSessionId);
        request.setComment("comment");
        request.setCriterionValues(List.of());

        when(eventParticipationService.addVoteWithCriteria(request, userId))
                .thenThrow(new ResponseStatusException(HttpStatus.FORBIDDEN));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> voteController.addVoteWithCriteria(request));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
        verify(eventParticipationService).addVoteWithCriteria(request, userId);
    }

    @Test
    void addVoteWithCriteriaShouldCreateVoteWhenSelfVoteIsEnabled() {
        UUID userId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        setCurrentUser(userId);

        VoteRequest request = new VoteRequest();
        request.setProjectId(projectId);
        request.setVotingSessionId(votingSessionId);
        request.setComment("comment");
        request.setCriterionValues(List.of());

        AnonymousVote savedVote = new AnonymousVote();
        savedVote.setId(UUID.randomUUID());

        VoteResponse voteResponse = new VoteResponse(savedVote, List.of());

        when(eventParticipationService.addVoteWithCriteria(request, userId)).thenReturn(voteResponse);

        ResponseEntity<VoteResponse> response = voteController.addVoteWithCriteria(request);

        assertEquals(201, response.getStatusCode().value());
        assertEquals(voteResponse, response.getBody());
        verify(eventParticipationService).addVoteWithCriteria(request, userId);
    }

    private void setCurrentUser(UUID userId) {
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken("user", null);
        auth.setDetails(userId);
        SecurityContextHolder.getContext().setAuthentication(auth);
    }
}
