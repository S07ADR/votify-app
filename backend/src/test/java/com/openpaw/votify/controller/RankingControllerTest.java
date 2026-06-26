package com.openpaw.votify.controller;

import com.openpaw.votify.entity.RankingEntry;
import com.openpaw.votify.service.RankingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RankingControllerTest {

    private RankingService rankingService;
    private RankingController rankingController;

    @BeforeEach
    void setUp() {
        rankingService = Mockito.mock(RankingService.class);
        rankingController = new RankingController();

        ReflectionTestUtils.setField(rankingController, "rankingService", rankingService);
    }

    @Test
    void getCategoryRankingShouldReturnOkWithRankingList() {
        UUID categoryId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();

        RankingEntry rankingEntry = RankingEntry.builder()
                .projectId(projectId)
                .title("Proyecto A")
                .score(8.5)
                .voteCount(1)
                .build();

        when(rankingService.getCategoryRanking(categoryId)).thenReturn(List.of(rankingEntry));

        ResponseEntity<List<RankingEntry>> response = rankingController.getCategoryRanking(categoryId);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(1, response.getBody().size());
        assertEquals(projectId, response.getBody().getFirst().getProjectId());
        assertEquals(8.5, response.getBody().getFirst().getScore());
        verify(rankingService).getCategoryRanking(categoryId);
    }
}