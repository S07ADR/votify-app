package com.openpaw.votify.observer.notification;

import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.service.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.UUID;

import static org.mockito.Mockito.verify;

class PersistNotificationObserverTest {

    private NotificationService notificationService;
    private PersistNotificationObserver observer;

    @BeforeEach
    void setUp() {
        notificationService = Mockito.mock(NotificationService.class);
        observer = new PersistNotificationObserver();

        ReflectionTestUtils.setField(observer, "notificationService", notificationService);
    }

    @Test
    void updateShouldPersistNotificationFromEventData() {
        UUID userId = UUID.randomUUID();
        NotificationEvent event = new NotificationEvent(
                userId,
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );

        observer.update(event);

        verify(notificationService).createNotification(
                userId,
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );
    }
}
