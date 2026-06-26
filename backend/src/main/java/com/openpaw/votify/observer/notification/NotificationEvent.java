package com.openpaw.votify.observer.notification;

import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;

import java.util.UUID;

public record NotificationEvent(
        UUID userId,
        NotificationType type,
        NotificationSeverity severity,
        String message
) {}