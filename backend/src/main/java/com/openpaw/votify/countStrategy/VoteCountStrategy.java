package com.openpaw.votify.countStrategy;

import com.openpaw.votify.entity.CriterionValue;
import com.openpaw.votify.entity.voteEntity.Vote;

import java.util.List;
import java.util.Map;

public class VoteCountStrategy extends CountStrategy {

    public VoteCountStrategy(Vote vote) {
        super(vote);
    }

    @Override
    public void count(Map<Double, Double> scores) {
        vote.setScore(10.0);
    }
}
