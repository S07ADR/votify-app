package com.openpaw.votify.service;

import com.openpaw.votify.entity.RankingEntry;
import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

class RankingServiceTest {

    private VoteService voteService;
    private CategoryProjectService categoryProjectService;
    private VotingSessionService votingSessionService;
    private CriterionValueService criterionValueService;
    private ProjectService projectService;
    private CategoryService categoryService;
    private RankingService rankingService;

    @BeforeEach
    void setUp() {
        voteService = Mockito.mock(VoteService.class);
        categoryProjectService = Mockito.mock(CategoryProjectService.class);
        votingSessionService = Mockito.mock(VotingSessionService.class);
        criterionValueService = Mockito.mock(CriterionValueService.class);
        projectService = Mockito.mock(ProjectService.class);
        categoryService = Mockito.mock(CategoryService.class);

        rankingService = new RankingService();

        ReflectionTestUtils.setField(rankingService, "voteService", voteService);
        ReflectionTestUtils.setField(rankingService, "categoryProjectService", categoryProjectService);
        ReflectionTestUtils.setField(rankingService, "votingSessionService", votingSessionService);
        ReflectionTestUtils.setField(rankingService, "criterionValueService", criterionValueService);
        ReflectionTestUtils.setField(rankingService, "projectService", projectService);
        ReflectionTestUtils.setField(rankingService, "categoryService", categoryService);
    }

    @Test
    void getCategoryRankingShouldReturnRankedProjects() {
        UUID categoryId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();
        UUID sessionId = UUID.randomUUID();

        AnonymousVote vote = new AnonymousVote();
        vote.setId(UUID.randomUUID());

        when(categoryProjectService.getProjectsByCategoryId(categoryId)).thenReturn(List.of(projectId));
        when(votingSessionService.findAllIdByCategoryId(categoryId)).thenReturn(List.of(sessionId));
        when(projectService.findTitleById(projectId)).thenReturn("Proyecto A");
        when(voteService.getVotesByProjectAndVotingSession(projectId, sessionId)).thenReturn(List.of(vote));
        when(criterionValueService.getVoteScore(vote.getId())).thenReturn(8.5);

        List<RankingEntry> result = rankingService.getCategoryRanking(categoryId);

        assertEquals(1, result.size());
        assertEquals(projectId, result.getFirst().getProjectId());
        assertEquals("Proyecto A", result.getFirst().getTitle());
        assertEquals(8.5, result.getFirst().getScore());
        assertEquals(1, result.getFirst().getVoteCount());
    }
}
