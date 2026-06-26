package com.openpaw.votify.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.openpaw.votify.converters.StringListConverter;
import com.openpaw.votify.enums.VotingSessionType;
import com.openpaw.votify.enums.VotingType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "voting_sessions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VotingSession {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "category_id")
    private UUID categoryId;
    @Column(name = "event_id")
    private UUID eventId;
    private VotingType type;
    @Column(name = "can_vote_own_project")
    private boolean canVoteOwnProject;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @Column(name = "voting_session_type")
    private VotingSessionType votingSessionType;

    @PrePersist
    void prePersist() {
        if (createdAt == null)
            createdAt = LocalDateTime.now();
    }

    @Column(name = "start_time")
    private LocalDateTime startTime;
    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "allowed_voters")
    @Convert(converter = StringListConverter.class)
    private List<String> allowedVoters = new ArrayList<>();
}
