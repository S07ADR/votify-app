package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

public class Registering extends State {

    public Registering(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        event.setStatus(EventStatus.MODIFYING);
        event.setState(new Modifying(event));
        return true;
    }

    @Override
    public boolean revert() {
        event.setStatus(EventStatus.PUBLISHED);
        event.setState(new Published(event));
        return true;
    }
}