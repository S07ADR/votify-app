package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.time.LocalDateTime;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EventStateTest {

    @Test
    void draftUpdateShouldMoveToPublishedWhenEventIsValid() {
        Event event = eventWithStatus(EventStatus.DRAFT);

        boolean updated = event.update();

        assertTrue(updated);
        assertEquals(EventStatus.PUBLISHED, event.getStatus());
        assertInstanceOf(Published.class, event.getState());
    }

    @Test
    void draftUpdateShouldNotChangeStateWhenEventHasNoName() {
        Event event = eventWithStatus(EventStatus.DRAFT);
        event.setName(null);

        boolean updated = event.update();

        assertFalse(updated);
        assertEquals(EventStatus.DRAFT, event.getStatus());
        assertInstanceOf(Draft.class, event.getState());
    }

    @Test
    void draftUpdateShouldNotChangeStateWhenStartDateIsAfterEndDate() {
        Event event = eventWithStatus(EventStatus.DRAFT);
        event.setStartDate(LocalDateTime.now().plusDays(2));
        event.setEndDate(LocalDateTime.now().plusDays(1));

        boolean updated = event.update();

        assertFalse(updated);
        assertEquals(EventStatus.DRAFT, event.getStatus());
        assertInstanceOf(Draft.class, event.getState());
    }

    @ParameterizedTest
    @MethodSource("simpleForwardTransitions")
    void updateShouldMoveSimpleStatesForward(
            EventStatus initialStatus,
            EventStatus expectedStatus,
            Class<? extends State> expectedState
    ) {
        Event event = eventWithStatus(initialStatus);

        boolean updated = event.update();

        assertTrue(updated);
        assertEquals(expectedStatus, event.getStatus());
        assertInstanceOf(expectedState, event.getState());
    }

    @ParameterizedTest
    @MethodSource("revertTransitions")
    void revertShouldMoveStatesBack(
            EventStatus initialStatus,
            EventStatus expectedStatus,
            Class<? extends State> expectedState
    ) {
        Event event = eventWithStatus(initialStatus);

        boolean reverted = event.revert();

        assertTrue(reverted);
        assertEquals(expectedStatus, event.getStatus());
        assertInstanceOf(expectedState, event.getState());
    }

    @Test
    void closedUpdateShouldNotChangeState() {
        Event event = eventWithStatus(EventStatus.CLOSED);

        boolean updated = event.update();

        assertFalse(updated);
        assertEquals(EventStatus.CLOSED, event.getStatus());
        assertInstanceOf(Closed.class, event.getState());
    }

    @Test
    void closedRevertShouldNotChangeState() {
        Event event = eventWithStatus(EventStatus.CLOSED);

        boolean reverted = event.revert();

        assertFalse(reverted);
        assertEquals(EventStatus.CLOSED, event.getStatus());
        assertInstanceOf(Closed.class, event.getState());
    }

    @Test
    void eventUpdateShouldResolveStateFromStatusWhenTransientStateIsNull() {
        Event event = eventWithStatus(EventStatus.PUBLISHED);

        assertNull(event.getState());

        boolean updated = event.update();

        assertTrue(updated);
        assertEquals(EventStatus.REGISTERING, event.getStatus());
        assertInstanceOf(Registering.class, event.getState());
    }

    private static Stream<Arguments> simpleForwardTransitions() {
        return Stream.of(
                Arguments.of(EventStatus.PUBLISHED, EventStatus.REGISTERING, Registering.class),
                Arguments.of(EventStatus.REGISTERING, EventStatus.MODIFYING, Modifying.class),
                Arguments.of(EventStatus.ACTIVE, EventStatus.VOTING, Voting.class),
                Arguments.of(EventStatus.VOTING, EventStatus.AWARDING, Awarding.class)
        );
    }

    private static Stream<Arguments> revertTransitions() {
        return Stream.of(
                Arguments.of(EventStatus.PUBLISHED, EventStatus.DRAFT, Draft.class),
                Arguments.of(EventStatus.REGISTERING, EventStatus.PUBLISHED, Published.class),
                Arguments.of(EventStatus.MODIFYING, EventStatus.REGISTERING, Registering.class),
                Arguments.of(EventStatus.ACTIVE, EventStatus.MODIFYING, Modifying.class),
                Arguments.of(EventStatus.VOTING, EventStatus.ACTIVE, Active.class),
                Arguments.of(EventStatus.AWARDING, EventStatus.VOTING, Voting.class)
        );
    }

    private static Event eventWithStatus(EventStatus status) {
        Event event = new Event();
        event.setStatus(status);
        event.setName("Hackathon");
        event.setStartDate(LocalDateTime.now().plusDays(1));
        event.setEndDate(LocalDateTime.now().plusDays(2));
        return event;
    }
}
