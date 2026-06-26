package com.openpaw.votify.countStrategy;

import com.openpaw.votify.entity.CriterionValue;

import java.util.List;
import java.util.Map;

public interface CountStrategyMethods {

    void count(Map<Double, Double> scores);
}
