package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

public class Active extends State {

    public Active(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        event.setStatus(EventStatus.VOTING);
        event.setState(new Voting(event));
        return true;
    }

    @Override
    public boolean revert() {
        event.setStatus(EventStatus.MODIFYING);
        event.setState(new Modifying(event));
        return true;
    }
}
