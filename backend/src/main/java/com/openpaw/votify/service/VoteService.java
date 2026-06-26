package com.openpaw.votify.service;

import com.openpaw.votify.countStrategy.CriteriaCountStrategy;
import com.openpaw.votify.countStrategy.VoteCountStrategy;
import com.openpaw.votify.dto.FullVoteDto;
import com.openpaw.votify.dto.VoteRequest;
import com.openpaw.votify.entity.CriterionValue;
import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.VoteResponse;
import com.openpaw.votify.enums.StrategyType;
import com.openpaw.votify.enums.VoteType;
import com.openpaw.votify.exception.DuplicateVoteException;
import com.openpaw.votify.exception.LengthExceededException;
import com.openpaw.votify.factory.voteFactory.VoteFactory;
import com.openpaw.votify.entity.voteEntity.*;
import com.openpaw.votify.repository.VoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

import static com.openpaw.votify.enums.VoteType.*;

@Service
public class VoteService {
    //TODO: Implement this on the Configurable work item.
    private static boolean LIMIT_ONE_VOTE_PER_CATEGORY = true;

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private CriterionValueService criterionValueService;

    @Autowired
    private VotingSessionService votingSessionService;

    @Autowired
    private UserService userService;

    private Map<VoteType, VoteFactory> voteFactories;

    @Autowired
    private CriterionService criterionService;

    public VoteService(List<VoteFactory> voteFactories) {
        this.voteFactories = voteFactories.stream().collect(Collectors.toMap(VoteFactory::getType, f -> f));
    }

    public Vote createWithFactory(VoteType type, Vote vote) {
        VoteFactory factory = voteFactories.get(type);
        return factory.create(vote);
    }

    private boolean isCommentShortEnough(String comment) {
        return comment.length() <= 500;
    }


    public List<AnonymousVote> getAllAnonymousVotes() {
        return voteRepository.findAll().stream()
                .map(vote -> (AnonymousVote) createWithFactory(ANONYMOUS, vote)).toList();
    }

    public List<GenericVote> getAllGenericVotes() {
        return voteRepository.findAll().stream()
                .map(vote -> (GenericVote) createWithFactory(GENERIC, vote)).toList();
    }

    public List<Vote> getAllVotes() { return voteRepository.findAll(); }
    
    private List<FullVoteDto> toFullVoteDtos(List<Vote> votes) {
        List<UUID> userIds = votes.stream()
                .map(Vote::getUserId)
                .filter(id -> id != null)
                .distinct()
                .toList();
        Map<UUID, User> userMap = userService.getUsersByIds(userIds);
        return votes.stream()
                .map(vote -> {
                    User user = userMap.get(vote.getUserId());
                    return new FullVoteDto(
                            vote.getId(),
                            vote.getProjectId(),
                            vote.getVotingSessionId(),
                            vote.getComment(),
                            vote.getCreatedAt(),
                            vote.getUserId(),
                            user != null ? user.getName() : "Desconocido",
                            user != null ? user.getEmail() : null
                    );
                })
                .toList();
    }

    public List<FullVoteDto> getAllFullVotesByEvent(UUID eventId) {
        return toFullVoteDtos(voteRepository.findAllByEventId(eventId));
    }

    public List<FullVoteDto> getAllFullVotes() {
        return toFullVoteDtos(getAllVotes());
    }

    public Vote addVote(Vote vote, boolean existsByUserIdAndCategoryId, StrategyType strategyType) {
        if(LIMIT_ONE_VOTE_PER_CATEGORY && existsByUserIdAndCategoryId)
            throw new DuplicateVoteException("Only one vote per category is allowed for each user.");
        else if (!isCommentShortEnough(vote.getComment()))
            throw new LengthExceededException("Max comment length exceeded.");

        if (strategyType == StrategyType.COUNT) {
            vote.setStrategy(strategyType);
            vote.setCountStrategy(new VoteCountStrategy(vote));
            vote.count(null);
        }

        return createWithFactory(ANONYMOUS, voteRepository.save(vote));
    }

    public Vote removeVote(UUID id) {
        Vote vote = voteRepository.findById(id).orElseThrow();
        voteRepository.deleteById(id);
        return createWithFactory(ANONYMOUS, vote);
    }
    
    public List<Vote> getVotesByProjectAndVotingSession(UUID projectId, UUID votingSessionId) {
        return voteRepository.findAllByProjectIdAndVotingSessionId(projectId, votingSessionId);
    }
    
    public double getProjectFinalScore(UUID projectId, UUID votingSessionId) {
        List<Vote> votes = getVotesByProjectAndVotingSession(projectId, votingSessionId);

        if (votes.isEmpty()) {
            return 0.0;
        }

        return votes.stream()
                .mapToDouble(vote -> criterionValueService.getVoteScore(vote.getId()))
                .average()
                .orElse(0.0);
    }

    public void setLimitOneVotePerCategory(boolean limitOneVotePerCategory) {
        LIMIT_ONE_VOTE_PER_CATEGORY = limitOneVotePerCategory;
    }

    public boolean existsByUserIdAndVotingSessionId(UUID userId, UUID votingSessionId) {
        return voteRepository.existsByUserIdAndVotingSessionId(userId, votingSessionId);
    }

    public VoteResponse saveVoteWithCriteria(VoteRequest request, UUID userId) {
        AnonymousVote source = AnonymousVote.builder()
                .projectId(request.getProjectId())
                .votingSessionId(request.getVotingSessionId())
                .comment(request.getComment())
                .userId(userId)
                .createdAt(LocalDateTime.now())
                .type(VoteType.GENERIC)
                .strategy(StrategyType.CRITERIA)
                .build();

        Vote vote = addVote(source, existsByUserIdAndCategoryId(source), StrategyType.CRITERIA);

        vote.setCountStrategy(new CriteriaCountStrategy(vote));

        List<CriterionValue> criterionValues = new ArrayList<>();
        Map<Double, Double> scores = new HashMap<>();
        for (VoteRequest.CriterionValuePayload cv : request.getCriterionValues()) {
            CriterionValue saved = criterionValueService.addCriterionValue(
                    CriterionValue.builder()
                            .criterionId(cv.getCriterionId())
                            .voteId(vote.getId())
                            .numericValue(cv.getNumericValue())
                            .build());
            criterionValues.add(saved);
            scores.put(criterionService.findWeightById(cv.getCriterionId()), (double) saved.getNumericValue());
        }

        vote.count(scores);
        voteRepository.save(vote);

        return new VoteResponse(vote, criterionValues);
    }

    public boolean existsByUserIdAndCategoryId(Vote vote) {
        UUID categoryId = votingSessionService.getCategoryId(vote.getVotingSessionId());
        List<UUID> votingSessionIds = votingSessionService.findAllIdByCategoryId(categoryId);

        for (UUID votingSessionId : votingSessionIds) {
            if (existsByUserIdAndVotingSessionId(vote.getUserId(), votingSessionId)) {
                return true;
            }
        }

        return false;
    }
}
