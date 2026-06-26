package com.openpaw.votify.observer.notification;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class NotificationSubject {

    @Autowired
    private List<NotificationObserver> observers;

    public void notify(NotificationEvent event) {
        for (NotificationObserver observer : observers) {
            observer.update(event);
        }
    }
}