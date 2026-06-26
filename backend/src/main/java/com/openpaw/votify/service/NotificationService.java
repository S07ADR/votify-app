package com.openpaw.votify.service;

import com.openpaw.votify.entity.Notification;
import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.observer.notification.NotificationEvent;
import com.openpaw.votify.observer.notification.NotificationSubject;
import com.openpaw.votify.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    @Lazy
    private NotificationSubject notificationSubject;

    @Autowired
    private UserEventService userEventService;

    public List<Notification> getNotificationsByUserId(UUID userId) {
        return notificationRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
    }

    public Notification createNotification(UUID userId, NotificationType type, NotificationSeverity severity, String message) {
        Notification notification = Notification.builder()
            .userId(userId)
            .type(type)
            .severity(severity)
            .message(message)
            .build();

        return notificationRepository.save(notification);
    }

    public void notifyUser(
            UUID userId,
            NotificationType type,
            NotificationSeverity severity,
            String message
    ) {
        notificationSubject.notify(new NotificationEvent(
                userId,
                type,
                severity,
                message
        ));
    }

    public void notifyEventParticipants(
        UUID eventId,
        NotificationType type,
        NotificationSeverity severity,
        String message
    ) {
        List<RoleType> notifiedRoles = List.of(
                RoleType.ADMIN,
                RoleType.JUROR,
                RoleType.COMPETITOR,
                RoleType.SUPERVISOR
        );

        userEventService.findUserIdsByEventIdAndRoles(eventId, notifiedRoles)
                .forEach(userId -> notifyUser(userId, type, severity, message));
    }
}