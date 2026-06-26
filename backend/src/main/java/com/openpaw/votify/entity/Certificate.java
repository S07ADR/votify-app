package com.openpaw.votify.entity;

import com.openpaw.votify.enums.CertificateType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "certificates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Certificate {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "project_id")
    private UUID projectId;
    @Column(name = "prize_id")
    private UUID prizeId;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @Column(name = "generation_date")
    private LocalDateTime generationDate;
    private CertificateType type;
}
