package com.openpaw.votify.service;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;
import com.openpaw.votify.enums.NotificationSeverity;
import com.openpaw.votify.enums.NotificationType;
import com.openpaw.votify.enums.RoleType;
import com.openpaw.votify.repository.EventRepository;
import com.openpaw.votify.repository.UserEventRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserEventRepository userEventRepository;

    @Autowired
    private NotificationService notificationService;

    public List<Event> findAll() { return eventRepository.findAll(); }

    public List<Event> findAllVisible(UUID userId) {
        List<Event> all = eventRepository.findAll();
        if (userId == null) {
            return all.stream()
                    .filter(e -> e.getStatus() != EventStatus.DRAFT)
                    .toList();
        }
        List<UUID> adminEventIds = userEventRepository.findEventIdsByUserIdAndRoleIn(
                userId, List.of(RoleType.ADMIN, RoleType.SUPERUSER));
        return all.stream()
                .filter(e -> e.getStatus() != EventStatus.DRAFT || adminEventIds.contains(e.getId()))
                .toList();
    }

    public Event findById(UUID id) { return eventRepository.findById(id).orElseThrow(); }

    public Event save(Event event) {
        return eventRepository.save(event);
    }

    @Transactional
    public Event update(UUID id, Event update) {
        Event event = eventRepository.findById(id).orElseThrow();
        EventStatus oldStatus = event.getStatus();
        boolean statusChanged = update.getStatus() != null && !Objects.equals(oldStatus, update.getStatus());
        // Only overwrite fields that the caller actually sends (non-null)
        if (update.getName()        != null) event.setName(update.getName());
        if (update.getDescription() != null) event.setDescription(update.getDescription());
        if (update.getStartDate()   != null) event.setStartDate(update.getStartDate());
        if (update.getEndDate()     != null) event.setEndDate(update.getEndDate());
        if (update.getStatus()      != null) event.setStatus(update.getStatus());
        if (update.getAutovote()    != null) event.setAutovote(update.getAutovote());
        Event saved = eventRepository.save(event);

        if (statusChanged) {
            notifyStatusChange(saved.getId(), update.getStatus());
        }

        return saved;
    }

    public Event delete(UUID id) {
        Event event = eventRepository.findById(id).orElseThrow();
        eventRepository.deleteById(id);
        return event;
    }

    public Boolean getAutovote(UUID eventId) {
        return eventRepository.findAutovoteById(eventId);
    }

    private void notifyStatusChange(UUID eventId, EventStatus status) {
        switch (status) {
            case REGISTERING -> notificationService.notifyEventParticipants(
                    eventId,
                    NotificationType.EVENT,
                    NotificationSeverity.INFO,
                    "Registration has started for an event."
            );
            case VOTING -> notificationService.notifyEventParticipants(
                    eventId,
                    NotificationType.VOTING,
                    NotificationSeverity.INFO,
                    "Voting has started for an event you are participating in."
            );
            case AWARDING -> notificationService.notifyEventParticipants(
                    eventId,
                    NotificationType.VOTING,
                    NotificationSeverity.INFO,
                    "Voting has ended. Results are being prepared."
            );
            case CLOSED -> notificationService.notifyEventParticipants(
                    eventId,
                    NotificationType.EVENT,
                    NotificationSeverity.WARNING,
                    "The event has been closed."
            );
            default -> {
            }
        }
    }

}
