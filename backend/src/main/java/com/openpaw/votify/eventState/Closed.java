package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import com.openpaw.votify.enums.EventStatus;

public class Closed extends State {

    public Closed(Event event) {
        super(event);
    }

    @Override
    public boolean update() {
        return false;
    }

    @Override
    public boolean revert() {
        return false;
    }
}