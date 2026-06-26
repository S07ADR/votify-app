package com.openpaw.votify.countStrategy;

import com.openpaw.votify.entity.voteEntity.AnonymousVote;
import com.openpaw.votify.entity.voteEntity.Vote;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;

class CountStrategyTest {

    @Test
    void voteCountStrategyShouldAssignFullScore() {
        Vote vote = new AnonymousVote();
        VoteCountStrategy strategy = new VoteCountStrategy(vote);

        strategy.count(null);

        assertEquals(10.0, vote.getScore());
    }

    @Test
    void criteriaCountStrategyShouldCalculateWeightedScore() {
        Vote vote = new AnonymousVote();
        CriteriaCountStrategy strategy = new CriteriaCountStrategy(vote);

        strategy.count(Map.of(
                0.6, 8.0,
                0.4, 10.0
        ));

        assertEquals(8.8, vote.getScore(), 0.001);
    }

    @Test
    void voteCountShouldDelegateToConfiguredStrategy() {
        Vote vote = new AnonymousVote();
        CountStrategy strategy = Mockito.mock(CountStrategy.class);
        Map<Double, Double> scores = Map.of(1.0, 10.0);
        vote.setCountStrategy(strategy);

        vote.count(scores);

        verify(strategy).count(scores);
    }
}
