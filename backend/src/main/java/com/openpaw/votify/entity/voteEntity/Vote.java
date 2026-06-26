package com.openpaw.votify.entity.voteEntity;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import com.openpaw.votify.countStrategy.CountStrategy;
import com.openpaw.votify.enums.StrategyType;
import com.openpaw.votify.enums.VoteType;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorColumn;
import jakarta.persistence.DiscriminatorType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "votes")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "type", discriminatorType = DiscriminatorType.STRING)
@Getter
@Setter
@NoArgsConstructor
@SuperBuilder
public abstract class Vote {

    public static final UUID PLACEHOLDER_VOTER_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "project_id")
    private UUID projectId;
    @Column(name = "voting_session_id")
    private UUID votingSessionId;
    private String comment;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @Column(name = "type", insertable = false, updatable = false)
    private VoteType type;
    @Column(name = "user_id")
    private UUID userId;
    private Double score;
    @Transient
    private CountStrategy countStrategy;
    private StrategyType strategy;

    public void count(Map<Double, Double> scores) {
        countStrategy.count(scores);
    }
}
