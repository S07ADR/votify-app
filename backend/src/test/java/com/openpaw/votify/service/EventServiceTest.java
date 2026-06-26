package com.openpaw.votify.service;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;
import com.openpaw.votify.repository.EventRepository;
import com.openpaw.votify.repository.UserEventRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class EventServiceTest {

    private EventRepository eventRepository;
    private EventService eventService;

    @BeforeEach
    void setUp() {
        eventRepository = Mockito.mock(EventRepository.class);
        UserEventRepository userEventRepository = Mockito.mock(UserEventRepository.class);
        NotificationService notificationService = Mockito.mock(NotificationService.class);

        eventService = new EventService();
        ReflectionTestUtils.setField(eventService, "eventRepository", eventRepository);
        ReflectionTestUtils.setField(eventService, "userEventRepository", userEventRepository);
        ReflectionTestUtils.setField(eventService, "notificationService", notificationService);
    }

    @Test
    void updateShouldPreserveExistingFieldsAndApplyProvidedStatus() {
        UUID eventId = UUID.randomUUID();
        LocalDateTime originalStart = LocalDateTime.now().plusDays(1);
        LocalDateTime originalEnd = LocalDateTime.now().plusDays(2);

        Event existing = new Event();
        existing.setId(eventId);
        existing.setName("Original event");
        existing.setDescription("Original description");
        existing.setStartDate(originalStart);
        existing.setEndDate(originalEnd);
        existing.setStatus(EventStatus.DRAFT);
        existing.setAutovote(false);

        Event update = new Event();
        update.setDescription("Updated description");
        update.setStatus(EventStatus.PUBLISHED);

        when(eventRepository.findById(eventId)).thenReturn(Optional.of(existing));
        when(eventRepository.save(any(Event.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Event result = eventService.update(eventId, update);

        assertEquals("Original event", result.getName());
        assertEquals("Updated description", result.getDescription());
        assertEquals(originalStart, result.getStartDate());
        assertEquals(originalEnd, result.getEndDate());
        assertEquals(EventStatus.PUBLISHED, result.getStatus());
        assertFalse(result.getAutovote());
        verify(eventRepository).save(existing);
    }

    @Test
    void findAllVisibleShouldHideDraftEventsForAnonymousUsers() {
        Event draft = new Event();
        draft.setId(UUID.randomUUID());
        draft.setStatus(EventStatus.DRAFT);

        Event published = new Event();
        published.setId(UUID.randomUUID());
        published.setStatus(EventStatus.PUBLISHED);

        when(eventRepository.findAll()).thenReturn(List.of(draft, published));

        List<Event> result = eventService.findAllVisible(null);

        assertEquals(List.of(published), result);
        verify(eventRepository).findAll();
    }
}
