package com.openpaw.votify.service;

import com.openpaw.votify.entity.Notification;
import com.openpaw.votify.entity.UserEvent;
import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.observer.notification.NotificationEvent;
import com.openpaw.votify.observer.notification.NotificationSubject;
import com.openpaw.votify.repository.NotificationRepository;
import com.openpaw.votify.repository.UserEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NotificationServiceTest {

    private NotificationRepository notificationRepository;
    private NotificationSubject notificationSubject;
    private UserEventRepository userEventRepository;
    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationRepository = Mockito.mock(NotificationRepository.class);
        notificationSubject = Mockito.mock(NotificationSubject.class);
        userEventRepository = Mockito.mock(UserEventRepository.class);
        notificationService = new NotificationService();

        ReflectionTestUtils.setField(notificationService, "notificationRepository", notificationRepository);
        ReflectionTestUtils.setField(notificationService, "notificationSubject", notificationSubject);
        ReflectionTestUtils.setField(notificationService, "userEventRepository", userEventRepository);
    }

    @Test
    void notifyUserShouldPublishNotificationEventToSubject() {
        UUID userId = UUID.randomUUID();

        notificationService.notifyUser(
                userId,
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );

        ArgumentCaptor<NotificationEvent> eventCaptor = ArgumentCaptor.forClass(NotificationEvent.class);
        verify(notificationSubject).notify(eventCaptor.capture());

        NotificationEvent event = eventCaptor.getValue();
        assertEquals(userId, event.userId());
        assertEquals(NotificationType.EVENT, event.type());
        assertEquals(NotificationSeverity.INFO, event.severity());
        assertEquals("Event status changed.", event.message());
    }

    @Test
    void notifyEventParticipantsShouldPublishOneEventPerDistinctParticipant() {
        UUID eventId = UUID.randomUUID();
        UUID firstUserId = UUID.randomUUID();
        UUID secondUserId = UUID.randomUUID();

        when(userEventRepository.findAllByEventIdAndRoleIn(any(), any())).thenReturn(List.of(
                UserEvent.builder().eventId(eventId).userId(firstUserId).role(RoleType.ADMIN).build(),
                UserEvent.builder().eventId(eventId).userId(firstUserId).role(RoleType.ADMIN).build(),
                UserEvent.builder().eventId(eventId).userId(secondUserId).role(RoleType.JUROR).build()
        ));

        notificationService.notifyEventParticipants(
                eventId,
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );

        verify(userEventRepository).findAllByEventIdAndRoleIn(
                eq(eventId),
                eq(List.of(RoleType.ADMIN, RoleType.JUROR, RoleType.COMPETITOR, RoleType.SUPERVISOR))
        );

        ArgumentCaptor<NotificationEvent> eventCaptor = ArgumentCaptor.forClass(NotificationEvent.class);
        verify(notificationSubject, times(2)).notify(eventCaptor.capture());

        List<UUID> notifiedUserIds = eventCaptor.getAllValues().stream()
                .map(NotificationEvent::userId)
                .toList();

        assertEquals(List.of(firstUserId, secondUserId), notifiedUserIds);
    }

    @Test
    void createNotificationShouldPersistNotification() {
        UUID userId = UUID.randomUUID();
        Notification savedNotification = Notification.builder()
                .userId(userId)
                .type(NotificationType.EVENT)
                .severity(NotificationSeverity.INFO)
                .message("Event status changed.")
                .build();

        when(notificationRepository.save(any(Notification.class))).thenReturn(savedNotification);

        Notification result = notificationService.createNotification(
                userId,
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );

        assertEquals(savedNotification, result);
        verify(notificationRepository).save(any(Notification.class));
    }
}
