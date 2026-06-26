package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

public class Published extends State {

    public Published(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        event.setStatus(EventStatus.REGISTERING);
        event.setState(new Registering(event));
        return true;
    }

    @Override
    public boolean revert() {
        event.setStatus(EventStatus.DRAFT);
        event.setState(new Draft(event));
        return true;
    }
}
