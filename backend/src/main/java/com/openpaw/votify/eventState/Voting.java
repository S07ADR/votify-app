package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;
public class Voting extends State {

    public Voting(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        event.setStatus(EventStatus.AWARDING);
        event.setState(new Awarding(event));
        return true;
    }

    @Override
    public boolean revert() {
        event.setStatus(EventStatus.ACTIVE);
        event.setState(new Active(event));
        return true;
    }
}