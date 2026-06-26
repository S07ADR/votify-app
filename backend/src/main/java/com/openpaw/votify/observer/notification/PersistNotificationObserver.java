package com.openpaw.votify.observer.notification;

import com.openpaw.votify.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class PersistNotificationObserver implements NotificationObserver {
    
    @Autowired
    private NotificationService notificationService;
    
    @Override
    public void update(NotificationEvent event) {
        notificationService.createNotification(
                event.userId(),
                event.type(),
                event.severity(),
                event.message()
        );    
    }
}