package com.openpaw.votify.entity;

import com.openpaw.votify.enums.EventStatus;
import com.openpaw.votify.eventState.*;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    @PrePersist
    public void prePersist() {
        if (createdAt == null)  createdAt = LocalDateTime.now();
        if (startDate == null)  startDate = LocalDateTime.now();
        if (endDate   == null)  endDate   = LocalDateTime.now().plusDays(7);
        if (autovote  == null)  autovote  = false;
    }
    @Column(name = "start_date")
    private LocalDateTime startDate;
    @Column(name = "end_date")
    private LocalDateTime endDate;
    private String name, description;
    private EventStatus status;
    private Boolean autovote;
    @Transient
    @JsonIgnore
    private State state;

    private State resolveState() {
        if (state == null) {
            state = switch (status) {
                case DRAFT       -> new Draft(this);
                case PUBLISHED   -> new Published(this);
                case REGISTERING -> new Registering(this);
                case MODIFYING   -> new Modifying(this);
                case ACTIVE      -> new Active(this);
                case VOTING      -> new Voting(this);
                case AWARDING    -> new Awarding(this);
                case CLOSED      -> new Closed(this);
            };
        }
        return state;
    }

    public boolean update() {
        return resolveState().update();
    }

    public boolean revert() {
        return resolveState().revert();
    }
}
