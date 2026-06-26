package com.openpaw.votify.entity;

import com.openpaw.votify.entity.voteEntity.Vote;
import com.openpaw.votify.enums.VoteType;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class VoteResponse {
    private Vote vote;
    private List<CriterionValue> criterionValues;
}
