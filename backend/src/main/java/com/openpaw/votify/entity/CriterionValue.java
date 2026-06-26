package com.openpaw.votify.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "criterion_values")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CriterionValue {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "criterion_id")
    private UUID criterionId;
    @Column(name = "vote_id")
    private UUID voteId;
    @Column(name = "numeric_value")
    private float numericValue;
}
