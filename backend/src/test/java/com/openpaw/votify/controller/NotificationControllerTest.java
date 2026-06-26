package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Notification;
import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.service.NotificationService;
import com.openpaw.votify.service.UserEventService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NotificationControllerTest {

    private NotificationService notificationService;
    private UserEventService userEventService;
    private NotificationController notificationController;

    @BeforeEach
    void setUp() {
        notificationService = Mockito.mock(NotificationService.class);
        userEventService = Mockito.mock(UserEventService.class);
        notificationController = new NotificationController();

        ReflectionTestUtils.setField(notificationController, "notificationService", notificationService);
        ReflectionTestUtils.setField(notificationController, "userEventService", userEventService);
    }

    @Test
    void getMyNotificationsShouldReturnCurrentUserNotifications() {
        UUID userId = UUID.randomUUID();
        Notification notification = Notification.builder()
                .userId(userId)
                .type(NotificationType.EVENT)
                .severity(NotificationSeverity.INFO)
                .message("Event status changed.")
                .build();

        when(userEventService.getCurrentUserId()).thenReturn(userId);
        when(notificationService.getNotificationsByUserId(userId)).thenReturn(List.of(notification));

        ResponseEntity<List<Notification>> response = notificationController.getMyNotifications();

        assertEquals(200, response.getStatusCode().value());
        assertEquals(1, response.getBody().size());
        assertEquals(notification, response.getBody().getFirst());
        verify(userEventService).getCurrentUserId();
        verify(notificationService).getNotificationsByUserId(userId);
    }

    @Test
    void getMyNotificationsShouldReturnEmptyListWhenUserHasNoNotifications() {
        UUID userId = UUID.randomUUID();

        when(userEventService.getCurrentUserId()).thenReturn(userId);
        when(notificationService.getNotificationsByUserId(userId)).thenReturn(List.of());

        ResponseEntity<List<Notification>> response = notificationController.getMyNotifications();

        assertEquals(200, response.getStatusCode().value());
        assertTrue(response.getBody().isEmpty());
        verify(userEventService).getCurrentUserId();
        verify(notificationService).getNotificationsByUserId(userId);
    }
}
