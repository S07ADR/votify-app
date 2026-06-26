package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Notification;
import com.openpaw.votify.service.NotificationService;
import com.openpaw.votify.service.UserEventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserEventService userEventService;

    @GetMapping("/me")
    public ResponseEntity<List<Notification>> getMyNotifications() {
        return ResponseEntity.ok(
                notificationService.getNotificationsByUserId(userEventService.getCurrentUserId())
        );
    }
}