package com.openpaw.votify.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "prizes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Prize {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    private String name;
    private int position;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @Column(name = "voting_session_id")
    private UUID votingSessionId;
    @Column(name = "category_id")
    private UUID categoryId;
}
