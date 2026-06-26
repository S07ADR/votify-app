package com.openpaw.votify.entity;

import com.openpaw.votify.enums.MaterialType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "materials")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Material {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @Column(name = "uploaded_at")
    private LocalDateTime uploadedAt;
    private String name, url;
    @Column(name = "type")
    private MaterialType fileType;
    private int size;
}
