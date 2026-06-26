package com.openpaw.votify.countStrategy;

import com.openpaw.votify.entity.voteEntity.Vote;
import java.util.Map;

public class CriteriaCountStrategy extends CountStrategy {

    public CriteriaCountStrategy(Vote vote) {
        super(vote);
    }

    @Override
    public void count(Map<Double, Double> scores) {

        double finalScore = 0;

        for (Double d : scores.keySet()) {
            finalScore += d * scores.get(d);
        }

        vote.setScore(finalScore);
    }
}
