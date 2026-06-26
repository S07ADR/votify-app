package com.openpaw.votify.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@AllArgsConstructor
public class FullVoteDto {
    private UUID id;
    private UUID projectId;
    private UUID votingSessionId;
    private String comment;
    private LocalDateTime createdAt;
    private UUID userId;
    private String userName;
    private String userEmail;
}
