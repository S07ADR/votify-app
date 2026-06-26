package com.openpaw.votify.service;

import com.openpaw.votify.dto.VoteRequest;
import com.openpaw.votify.entity.CriterionValue;
import com.openpaw.votify.entity.VoteResponse;
import com.openpaw.votify.enums.StrategyType;
import com.openpaw.votify.exception.DuplicateVoteException;
import com.openpaw.votify.factory.voteFactory.AnonymousVoteFactory;
import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.entity.voteEntity.GenericVote;
import com.openpaw.votify.entity.voteEntity.Vote;
import com.openpaw.votify.repository.VoteRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class VoteServiceTest {

    private VoteRepository voteRepository;
    private CriterionValueService criterionValueService;
    private VotingSessionService votingSessionService;
    private CriterionService criterionService;
    private VoteService voteService;

    @BeforeEach
    void setUp() {
        voteRepository = Mockito.mock(VoteRepository.class);
        criterionValueService = Mockito.mock(CriterionValueService.class);
        votingSessionService = Mockito.mock(VotingSessionService.class);
        criterionService = Mockito.mock(CriterionService.class);
        voteService = new VoteService(List.of(new AnonymousVoteFactory()));
        ReflectionTestUtils.setField(voteService, "voteRepository", voteRepository);
        ReflectionTestUtils.setField(voteService, "criterionValueService", criterionValueService);
        ReflectionTestUtils.setField(voteService, "votingSessionService", votingSessionService);
        ReflectionTestUtils.setField(voteService, "criterionService", criterionService);
    }

    @Test
    void getVotesByProjectAndVotingSessionShouldReturnEmptyListWhenThereAreNoVotes() {
        UUID projectId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        when(voteRepository.findAllByProjectIdAndVotingSessionId(projectId, votingSessionId))
                .thenReturn(List.of());

        List<Vote> result = voteService.getVotesByProjectAndVotingSession(projectId, votingSessionId);

        assertTrue(result.isEmpty());
        verify(voteRepository).findAllByProjectIdAndVotingSessionId(projectId, votingSessionId);
    }

    @Test
    void getVotesByProjectAndVotingSessionShouldReturnVotesWhenPresent() {
        UUID projectId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();

        AnonymousVote vote1 = new AnonymousVote();
        vote1.setId(UUID.randomUUID());

        AnonymousVote vote2 = new AnonymousVote();
        vote2.setId(UUID.randomUUID());

        when(voteRepository.findAllByProjectIdAndVotingSessionId(projectId, votingSessionId))
                .thenReturn(List.of(vote1, vote2));

        List<Vote> result = voteService.getVotesByProjectAndVotingSession(projectId, votingSessionId);

        assertEquals(2, result.size());
        verify(voteRepository).findAllByProjectIdAndVotingSessionId(projectId, votingSessionId);
    }

    @Test
    void addVoteShouldThrowWhenVoteAlreadyExistsForCategory() {
        AnonymousVote vote = new AnonymousVote();
        vote.setProjectId(UUID.randomUUID());
        vote.setVotingSessionId(UUID.randomUUID());
        vote.setComment("comment");

        assertThrows(DuplicateVoteException.class, () -> voteService.addVote(vote, true, StrategyType.COUNT));

        verifyNoInteractions(voteRepository);
    }

    @Test
    void addVoteShouldSaveWhenVoteDoesNotExistForCategory() {
        AnonymousVote vote = new AnonymousVote();
        vote.setProjectId(UUID.randomUUID());
        vote.setVotingSessionId(UUID.randomUUID());
        vote.setComment("comment");

        AnonymousVote savedVote = new AnonymousVote();
        savedVote.setId(UUID.randomUUID());

        when(voteRepository.save(any())).thenReturn(savedVote);

        Vote result = voteService.addVote(vote, false, StrategyType.COUNT);

        assertInstanceOf(AnonymousVote.class, result);
        verify(voteRepository).save(any());
    }

    @Test
    void addVoteShouldApplyCountStrategyWhenStrategyTypeIsCount() {
        AnonymousVote vote = new AnonymousVote();
        vote.setProjectId(UUID.randomUUID());
        vote.setVotingSessionId(UUID.randomUUID());
        vote.setComment("comment");

        when(voteRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        voteService.addVote(vote, false, StrategyType.COUNT);

        ArgumentCaptor<Vote> voteCaptor = ArgumentCaptor.forClass(Vote.class);
        verify(voteRepository).save(voteCaptor.capture());

        Vote savedVote = voteCaptor.getValue();
        assertEquals(StrategyType.COUNT, savedVote.getStrategy());
        assertEquals(10.0, savedVote.getScore());
    }

    @Test
    void saveVoteWithCriteriaShouldPersistVoteAndCriterionValues() {
        UUID userId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();
        UUID votingSessionId = UUID.randomUUID();
        UUID categoryId = UUID.randomUUID();
        UUID usabilityCriterionId = UUID.randomUUID();
        UUID designCriterionId = UUID.randomUUID();

        VoteRequest request = new VoteRequest();
        request.setProjectId(projectId);
        request.setVotingSessionId(votingSessionId);
        request.setComment("criteria vote");
        request.setCriterionValues(List.of(
                criterionPayload(usabilityCriterionId, 8),
                criterionPayload(designCriterionId, 10)
        ));

        when(votingSessionService.getCategoryId(votingSessionId)).thenReturn(categoryId);
        when(votingSessionService.findAllIdByCategoryId(categoryId)).thenReturn(List.of(votingSessionId));
        when(voteRepository.existsByUserIdAndVotingSessionId(userId, votingSessionId)).thenReturn(false);
        when(voteRepository.save(any())).thenAnswer(invocation -> {
            Vote vote = invocation.getArgument(0);
            if (vote.getId() == null) {
                vote.setId(UUID.randomUUID());
            }
            return vote;
        });
        when(criterionValueService.addCriterionValue(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(criterionService.findWeightById(usabilityCriterionId)).thenReturn(0.6);
        when(criterionService.findWeightById(designCriterionId)).thenReturn(0.4);

        VoteResponse response = voteService.saveVoteWithCriteria(request, userId);

        assertEquals(2, response.getCriterionValues().size());
        assertEquals(projectId, response.getVote().getProjectId());
        assertEquals(votingSessionId, response.getVote().getVotingSessionId());
        assertEquals("criteria vote", response.getVote().getComment());
        verify(voteRepository, times(2)).save(any());
        verify(criterionValueService, times(2)).addCriterionValue(any(CriterionValue.class));
    }

    @Test
    void getAllAnonymousVotesShouldHideTraceableVoteData() {
        GenericVote storedVote = new GenericVote();
        storedVote.setId(UUID.randomUUID());
        storedVote.setProjectId(UUID.randomUUID());
        storedVote.setVotingSessionId(UUID.randomUUID());
        storedVote.setComment("comment");
        storedVote.setUserId(UUID.randomUUID());

        when(voteRepository.findAll()).thenReturn(List.of(storedVote));

        List<AnonymousVote> result = voteService.getAllAnonymousVotes();

        assertEquals(1, result.size());
        assertEquals(storedVote.getId(), result.getFirst().getId());
        assertEquals(storedVote.getComment(), result.getFirst().getComment());
        assertNull(result.getFirst().getUserId());
        verify(voteRepository).findAll();
    }

    private static VoteRequest.CriterionValuePayload criterionPayload(UUID criterionId, float numericValue) {
        VoteRequest.CriterionValuePayload payload = new VoteRequest.CriterionValuePayload();
        payload.setCriterionId(criterionId);
        payload.setNumericValue(numericValue);
        return payload;
    }
}
