package com.openpaw.votify.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@AllArgsConstructor
@Builder
public class RankingEntry {
    private UUID projectId;
    private String title;
    private double score;
    private int voteCount;
}
