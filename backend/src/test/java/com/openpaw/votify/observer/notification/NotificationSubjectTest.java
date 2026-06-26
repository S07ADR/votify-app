package com.openpaw.votify.observer.notification;

import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.mockito.Mockito.verify;

class NotificationSubjectTest {

    private NotificationSubject notificationSubject;
    private NotificationObserver firstObserver;
    private NotificationObserver secondObserver;

    @BeforeEach
    void setUp() {
        notificationSubject = new NotificationSubject();
        firstObserver = Mockito.mock(NotificationObserver.class);
        secondObserver = Mockito.mock(NotificationObserver.class);

        ReflectionTestUtils.setField(notificationSubject, "observers", List.of(firstObserver, secondObserver));
    }

    @Test
    void notifyShouldSendEventToAllConfiguredObservers() {
        NotificationEvent event = new NotificationEvent(
                UUID.randomUUID(),
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );

        notificationSubject.notify(event);

        verify(firstObserver).update(event);
        verify(secondObserver).update(event);
    }

    @Test
    void notifyShouldDoNothingWhenThereAreNoObservers() {
        ReflectionTestUtils.setField(notificationSubject, "observers", List.of());

        NotificationEvent event = new NotificationEvent(
                UUID.randomUUID(),
                NotificationType.EVENT,
                NotificationSeverity.INFO,
                "Event status changed."
        );

        assertDoesNotThrow(() -> notificationSubject.notify(event));
    }
}
