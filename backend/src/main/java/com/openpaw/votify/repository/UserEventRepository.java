package com.openpaw.votify.repository;

import com.openpaw.votify.entity.UserEvent;
import com.openpaw.votify.enums.RoleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserEventRepository extends JpaRepository<UserEvent, UUID> {

    public UserEvent findByUserIdAndEventId(UUID userId, UUID eventId);

    @Query("SELECT ue.eventId FROM UserEvent ue WHERE ue.userId = :userId")
    List<UUID> findAllEventIdByUserId(@Param("userId") UUID userId);

    List<UserEvent> findAllByEventIdAndRole(UUID eventId, RoleType role);

    List<UserEvent> findAllByEventIdAndRoleIn(UUID eventId, List<RoleType> roles);

    long countByEventId(UUID eventId);

    void deleteByEventIdAndUserId(UUID eventId, UUID userId);

    @Query("SELECT ue.eventId FROM UserEvent ue WHERE ue.userId = :userId AND ue.role IN :roles")
    List<UUID> findEventIdsByUserIdAndRoleIn(@Param("userId") UUID userId, @Param("roles") List<RoleType> roles);
}
