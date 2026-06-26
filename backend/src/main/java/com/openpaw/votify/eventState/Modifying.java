package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

import java.time.LocalDateTime;

public class Modifying extends State {

    public Modifying(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        if (LocalDateTime.now().isAfter(event.getStartDate())) {
            event.setStatus(EventStatus.ACTIVE);
            event.setState(new Active(event));
        }
        return false;
    }

    @Override
    public boolean revert() {
        event.setStatus(EventStatus.REGISTERING);
        event.setState(new Registering(event));
        return true;
    }
}