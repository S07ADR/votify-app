package com.openpaw.votify.service;

import com.openpaw.votify.entity.VotingSession;
import com.openpaw.votify.repository.VotingSessionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class VotingSessionServiceTest {

    private VotingSessionRepository votingSessionRepository;
    private VotingSessionService votingSessionService;

    @BeforeEach
    void setUp() {
        votingSessionRepository = Mockito.mock(VotingSessionRepository.class);
        votingSessionService = new VotingSessionService();

        ReflectionTestUtils.setField(votingSessionService, "votingSessionRepository", votingSessionRepository);
    }

    @Test
    void getAllowedVotersShouldReturnCurrentAllowedVoters() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        VotingSession votingSession = new VotingSession();
        votingSession.setId(votingSessionId);
        votingSession.setEventId(eventId);
        votingSession.setAllowedVoters(List.of("JUROR", "PUBLIC"));

        when(votingSessionRepository.findById(votingSessionId)).thenReturn(Optional.of(votingSession));

        List<String> result = votingSessionService.getAllowedVoters(eventId, votingSessionId);

        assertEquals(List.of("JUROR", "PUBLIC"), result);
        verify(votingSessionRepository).findById(votingSessionId);
    }

    @Test
    void updateAllowedVotersShouldNormalizeAndSaveRoles() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        VotingSession votingSession = new VotingSession();
        votingSession.setId(votingSessionId);
        votingSession.setEventId(eventId);

        when(votingSessionRepository.findById(votingSessionId)).thenReturn(Optional.of(votingSession));
        when(votingSessionRepository.save(votingSession)).thenReturn(votingSession);

        List<String> result = votingSessionService.updateAllowedVoters(
                eventId,
                votingSessionId,
                List.of("juror", "public")
        );

        assertEquals(List.of("JUROR", "PUBLIC"), result);
        assertEquals(List.of("JUROR", "PUBLIC"), votingSession.getAllowedVoters());
        verify(votingSessionRepository).save(votingSession);
    }

    @Test
    void updateAllowedVotersShouldThrowWhenRoleDoesNotExist() {
        UUID eventId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        VotingSession votingSession = new VotingSession();
        votingSession.setId(votingSessionId);
        votingSession.setEventId(eventId);

        when(votingSessionRepository.findById(votingSessionId)).thenReturn(Optional.of(votingSession));

        assertThrows(IllegalArgumentException.class,
                () -> votingSessionService.updateAllowedVoters(eventId, votingSessionId, List.of("banana")));

        verify(votingSessionRepository, never()).save(any());
    }
}
