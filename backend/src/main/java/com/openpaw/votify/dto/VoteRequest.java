package com.openpaw.votify.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
public class VoteRequest {
    private UUID voterId;
    private UUID projectId;
    private UUID votingSessionId;
    private String comment;
    private List<CriterionValuePayload> criterionValues;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class CriterionValuePayload {
        private UUID criterionId;
        private float numericValue;
    }
}
