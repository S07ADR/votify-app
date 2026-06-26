package com.openpaw.votify.factory;

import java.util.Map;

public interface Factory<T, E> {

    E getType();
    T create(T source);
}
