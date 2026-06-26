package com.openpaw.votify.eventState;

import com.openpaw.votify.entity.Event;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public abstract class State implements StateMethods {

    Event event;

    public State(Event event) {
        this.event = event;
    }

    public abstract boolean update();
    public abstract boolean revert();
}
