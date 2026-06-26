package com.openpaw.votify.entity;

import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
public class ProjectData {

    private String title;
    private int voteCount = 0;
    private List<Double> sessionScores = new ArrayList<>();

    public ProjectData(String title) { this.title = title; }
    public void addVotes(int count) { this.voteCount += count; }
    public void addSessionScore(double score) { this.sessionScores.add(score); }
    public double getGlobalAverage() {
        return sessionScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
    }
}