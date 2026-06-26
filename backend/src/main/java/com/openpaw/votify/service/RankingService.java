package com.openpaw.votify.service;

import com.openpaw.votify.entity.ProjectData;
import com.openpaw.votify.entity.RankingEntry;
import com.openpaw.votify.entity.voteEntity.Vote;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RankingService {

    @Autowired
    private VoteService voteService;

    @Autowired
    private CategoryProjectService categoryProjectService;

    @Autowired
    private VotingSessionService votingSessionService;

    @Autowired
    private CriterionValueService criterionValueService;

    @Autowired
    private ProjectService projectService;

    @Autowired
    private CategoryService categoryService;

    public List<RankingEntry> getCategoryRanking(UUID categoryId) {
        List<UUID> projectIds = categoryProjectService.getProjectsByCategoryId(categoryId);
        List<UUID> votingSessionIds = votingSessionService.findAllIdByCategoryId(categoryId);
        Map<UUID, ProjectData> categoryData = new HashMap<>();

        for (UUID projectId : projectIds) {
            ProjectData projectData = categoryData.computeIfAbsent(projectId,
                    id -> new ProjectData(projectService.findTitleById(id)));

            processProjectScores(projectId, votingSessionIds, projectData);
        }

        return buildRankingEntries(categoryData);
    }

    public List<RankingEntry> getGlobalRanking(UUID eventId) {
        List<UUID> categoryIds = categoryService.findAllIdByEventId(eventId);
        Map<UUID, ProjectData> globalData = new HashMap<>();

        for (UUID categoryId : categoryIds) {
            List<UUID> projectIds = categoryProjectService.getProjectsByCategoryId(categoryId);
            List<UUID> votingSessionIds = votingSessionService.findAllIdByCategoryId(categoryId);

            for (UUID projectId : projectIds) {
                ProjectData projectData = globalData.computeIfAbsent(projectId,
                        id -> new ProjectData(projectService.findTitleById(id)));

                processProjectScores(projectId, votingSessionIds, projectData);
            }
        }

        return buildRankingEntries(globalData);
    }

    private void processProjectScores(UUID projectId, List<UUID> votingSessionIds, ProjectData projectData) {
        for (UUID votingSessionId : votingSessionIds) {
            List<Vote> votes = voteService.getVotesByProjectAndVotingSession(projectId, votingSessionId);
            if (!votes.isEmpty()) {
                double sessionAvg = votes.stream()
                        .mapToDouble(vote -> {
                            Double score = vote.getScore();
                            return score != null ? score : criterionValueService.getVoteScore(vote.getId());
                        })
                        .average()
                        .orElse(0.0);
                projectData.addSessionScore(sessionAvg);
                projectData.addVotes(votes.size());
            }
        }
    }

    private List<RankingEntry> buildRankingEntries(Map<UUID, ProjectData> data) {
        return data.entrySet().stream()
                .map(entry -> RankingEntry.builder()
                        .projectId(entry.getKey())
                        .title(entry.getValue().getTitle())
                        .score(entry.getValue().getGlobalAverage())
                        .voteCount(entry.getValue().getVoteCount())
                        .build())
                .sorted(Comparator.comparingDouble(RankingEntry::getScore).reversed())
                .collect(Collectors.toList());
    }
}