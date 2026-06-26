package com.openpaw.votify.service;

import com.openpaw.votify.entity.User;
import com.openpaw.votify.entity.UserEvent;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.repository.UserEventRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.when;

class UserEventServiceTest {

    private UserEventRepository userEventRepository;
    private UserEventService userEventService;
    private UserService userService;

    @BeforeEach
    void setUp() {
        userEventRepository = Mockito.mock(UserEventRepository.class);
        userService = Mockito.mock(UserService.class);

        userEventService = new UserEventService();
        ReflectionTestUtils.setField(userEventService, "userEventRepository", userEventRepository);
        ReflectionTestUtils.setField(userEventService, "userService", userService);

        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getCurrentUserIdShouldReturnAuthenticatedUserId() {
        UUID userId = UUID.randomUUID();

        User user = new User();
        user.setId(userId);
        user.setEmail("test@test.com");

        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated("test@test.com", null, java.util.List.of())
        );

        when(userService.findByEmail("test@test.com")).thenReturn(Optional.of(user));

        UUID result = userEventService.getCurrentUserId();

        assertEquals(userId, result);
        verify(userService).findByEmail("test@test.com");
    }

    @Test
    void getCurrentUserIdShouldThrowWhenAuthenticatedUserDoesNotExist() {
        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated("missing@test.com", null, java.util.List.of())
        );

        when(userService.findByEmail("missing@test.com")).thenReturn(Optional.empty());

        assertThrows(AccessDeniedException.class, () -> userEventService.getCurrentUserId());

        verify(userService).findByEmail("missing@test.com");
    }

    @Test
    void getCurrentUserRoleForEventShouldReturnRoleWhenAuthenticatedUserHasRoleInEvent() {
        UUID userId = UUID.randomUUID();
        UUID eventId = UUID.randomUUID();

        User user = new User();
        user.setId(userId);
        user.setEmail("test@test.com");

        UserEvent userEvent = new UserEvent();
        userEvent.setUserId(userId);
        userEvent.setEventId(eventId);
        userEvent.setRole(RoleType.JUROR);

        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated("test@test.com", null, java.util.List.of())
        );

        when(userService.findByEmail("test@test.com")).thenReturn(Optional.of(user));
        when(userEventRepository.findByUserIdAndEventId(userId, eventId)).thenReturn(userEvent);

        RoleType result = userEventService.getCurrentUserRoleForEvent(eventId, 1);

        assertEquals(RoleType.JUROR, result);
        verify(userService).findByEmail("test@test.com");
        verify(userEventRepository).findByUserIdAndEventId(userId, eventId);
    }

    @Test
    void getCurrentUserRoleForEventShouldThrowWhenRequestIsUnauthenticated() {
        UUID eventId = UUID.randomUUID();

        assertThrows(AccessDeniedException.class, () -> userEventService.getCurrentUserRoleForEvent(eventId, 1));
    }

    @Test
    void getCurrentUserRoleForEventShouldThrowWhenUserHasNoRoleInEvent() {
        UUID userId = UUID.randomUUID();
        UUID eventId = UUID.randomUUID();

        User user = new User();
        user.setId(userId);
        user.setEmail("test@test.com");

        SecurityContextHolder.getContext().setAuthentication(
                UsernamePasswordAuthenticationToken.authenticated("test@test.com", null, java.util.List.of())
        );

        when(userService.findByEmail("test@test.com")).thenReturn(Optional.of(user));
        when(userEventRepository.findByUserIdAndEventId(userId, eventId)).thenReturn(null);

        assertThrows(AccessDeniedException.class, () -> userEventService.getCurrentUserRoleForEvent(eventId, 1));

        verify(userService).findByEmail("test@test.com");
        verify(userEventRepository).findByUserIdAndEventId(userId, eventId);
    }

    @Test
    void assignRoleShouldRegisterAllUsersWithSpecificRoleInEvent() {
        UUID eventId = UUID.randomUUID();
        List<UUID> userIds = List.of(UUID.randomUUID(), UUID.randomUUID(), UUID.randomUUID());

        userIds.forEach(userId -> {
            when(userEventRepository.findByUserIdAndEventId(userId, eventId)).thenReturn(null);

            userEventService.assignRole(userId, eventId, RoleType.JUROR);
        });

        ArgumentCaptor<UserEvent> userEventCaptor = ArgumentCaptor.forClass(UserEvent.class);
        verify(userEventRepository, times(userIds.size())).save(userEventCaptor.capture());

        List<UserEvent> registeredUsers = userEventCaptor.getAllValues();
        assertEquals(userIds.size(), registeredUsers.size());

        for (int i = 0; i < userIds.size(); i++) {
            UUID expectedUserId = userIds.get(i);
            UserEvent registeredUser = registeredUsers.get(i);

            assertAll(
                    () -> assertEquals(expectedUserId, registeredUser.getUserId()),
                    () -> assertEquals(eventId, registeredUser.getEventId()),
                    () -> assertEquals(RoleType.JUROR, registeredUser.getRole())
            );
            verify(userEventRepository).findByUserIdAndEventId(expectedUserId, eventId);
        }
    }
}
