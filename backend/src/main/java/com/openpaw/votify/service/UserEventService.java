package com.openpaw.votify.service;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.UserEvent;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.repository.UserEventRepository;

@Service
public class UserEventService {

    @Autowired
    private UserEventRepository userEventRepository;

    @Autowired
    private UserProjectService userProjectService;

    @Autowired
    private UserService userService;

    public List<UUID> getAllUserEvents(UUID id) {
        return userEventRepository.findAllEventIdByUserId(id);
    }

    public UUID getCurrentUserId() {
        return getAuthenticatedUser().getId();
    }

    public RoleType getCurrentUserRoleForEvent(UUID eventId, int usage) {
        User user = getAuthenticatedUser();

        UserEvent userEvent = userEventRepository.findByUserIdAndEventId(user.getId(), eventId);

        if (userEvent == null) {
            if (usage == 1) {
                throw new AccessDeniedException("User has no role in event " + eventId);
            } else {
                userEvent = UserEvent.builder().role(RoleType.PUBLIC).eventId(eventId).userId(user.getId()).build();
                userEventRepository.save(userEvent);
            }
        }

        return userEvent.getRole();
    }

    private User getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new AccessDeniedException("Authentication required");
        }
        return userService.findByEmail(authentication.getName())
                .orElseThrow(() -> new AccessDeniedException("Authenticated user not found"));
    }

    public void assignRole(UUID userId, UUID eventId, RoleType role) {
        UserEvent existing = userEventRepository.findByUserIdAndEventId(userId, eventId);
        if (existing != null) {
            existing.setRole(role);
            userEventRepository.save(existing);
        } else {
            userEventRepository.save(new UserEvent(null, userId, eventId, role));
        }
    }

    public void ensureCompetitorRole(UUID userId, UUID eventId) {
        UserEvent existing = userEventRepository.findByUserIdAndEventId(userId, eventId);
        if (existing == null) {
            userEventRepository.save(new UserEvent(null, userId, eventId, RoleType.COMPETITOR));
        } else if (existing.getRole() == RoleType.PUBLIC) {
            existing.setRole(RoleType.COMPETITOR);
            userEventRepository.save(existing);
        }
    }

    public RoleType ensurePublicRole(UUID userId, UUID eventId) {
        UserEvent existing = userEventRepository.findByUserIdAndEventId(userId, eventId);
        if (existing == null) {
            userEventRepository.save(new UserEvent(null, userId, eventId, RoleType.PUBLIC));
            return RoleType.PUBLIC;
        }
        return existing.getRole();
    }

    public List<UUID> findAllJurorsByEvent(UUID eventId) {
        return userEventRepository.findAllByEventIdAndRole(eventId, RoleType.JUROR)
                .stream()
                .map(UserEvent::getUserId)
                .toList();
    }

    @org.springframework.transaction.annotation.Transactional
    public User deleteJurorByEvent(UUID eventId, UUID userId) {
        User user = userService.getUserById(userId);
        userEventRepository.deleteByEventIdAndUserId(eventId, userId);
        return user;
    }

    public User getByEmail(String email) {
        return userService.findByEmail(email).orElse(null);
    }

    public List<User> getAllJurorsForEvent(UUID eventId) {
        return findAllJurorsByEvent(eventId).stream()
                .map(userService::getUserById)
                .toList();
    }

    public boolean isUserRegistered(UUID userId, UUID eventId) {
        return userEventRepository.findByUserIdAndEventId(userId, eventId) != null;
    }

    public boolean isAdminInEvent(UUID userId, UUID eventId) {
        UserEvent ue = userEventRepository.findByUserIdAndEventId(userId, eventId);
        return ue != null && ue.getRole() == RoleType.ADMIN;
    }

    public long countParticipants(UUID eventId) {
        return userEventRepository.countByEventId(eventId);
    }

    public Set<UUID> getRestrictedUserIds(UUID eventId) {
        List<RoleType> restricted = List.of(RoleType.ADMIN, RoleType.JUROR, RoleType.SUPERVISOR, RoleType.SUPERUSER);
        return userEventRepository.findAllByEventIdAndRoleIn(eventId, restricted)
                .stream()
                .map(UserEvent::getUserId)
                .collect(Collectors.toSet());
    }

    public List<UUID> findUserIdsByEventIdAndRoles(UUID eventId, List<RoleType> roles) {
        return userEventRepository.findAllByEventIdAndRoleIn(eventId, roles)
                .stream()
                .map(UserEvent::getUserId)
                .distinct()
                .toList();
    }
}
