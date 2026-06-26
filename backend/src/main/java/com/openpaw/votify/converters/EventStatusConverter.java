package com.openpaw.votify.converters;

import com.openpaw.votify.enums.EventStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.w3c.dom.events.EventException;

@Converter(autoApply = true)
public class EventStatusConverter implements AttributeConverter<EventStatus, String> {
    @Override
    public String convertToDatabaseColumn(EventStatus attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case PUBLISHED -> "published";
            case REGISTERING -> "registering";
            case MODIFYING -> "modifying";
            case ACTIVE -> "active";
            case VOTING -> "voting";
            case AWARDING -> "awarding";
            case CLOSED -> "closed";
            default -> "draft";
        };
    }

    @Override
    public EventStatus convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "publishede" -> EventStatus.PUBLISHED;
            case "registering" -> EventStatus.REGISTERING;
            case "modifying" -> EventStatus.MODIFYING;
            case "active" -> EventStatus.ACTIVE;
            case "voting" -> EventStatus.VOTING;
            case "awarding" -> EventStatus.AWARDING;
            case "closed" -> EventStatus.CLOSED;
            default -> EventStatus.DRAFT;
        };
    }
}
