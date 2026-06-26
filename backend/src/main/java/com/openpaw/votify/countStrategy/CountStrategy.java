package com.openpaw.votify.countStrategy;

import com.openpaw.votify.entity.Criterion;
import com.openpaw.votify.entity.CriterionValue;
import com.openpaw.votify.entity.voteEntity.Vote;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
public abstract class CountStrategy implements CountStrategyMethods {

    Vote vote;

    public CountStrategy(Vote vote) {
        this.vote = vote;
    }

    public abstract void count(Map<Double, Double> scores);

}
