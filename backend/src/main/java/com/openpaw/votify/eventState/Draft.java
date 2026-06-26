package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

public class Draft extends State {

    public Draft(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        if (event.getStartDate().isBefore(event.getEndDate()) && event.getName() != null) {
            event.setStatus(EventStatus.PUBLISHED);
            event.setState(new Published(event));
            return true;
        }
        return false;
    }

    @Override
    public boolean revert() {
        return false;
    }
}
