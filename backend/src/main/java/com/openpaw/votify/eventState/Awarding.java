package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

import java.time.LocalDateTime;

public class Awarding extends State {

    public Awarding(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        if (LocalDateTime.now().isAfter(event.getEndDate())) {
            event.setStatus(EventStatus.CLOSED);
            event.setState(new Closed(event));
        }
        return false;
    }

    @Override
    public boolean revert() {
        event.setStatus(EventStatus.VOTING);
        event.setState(new Voting(event));
        return true;
    }
}