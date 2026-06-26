package com.openpaw.votify.converters;

import com.openpaw.votify.enums.VotingSessionType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class VotingSessionTypeConverter implements AttributeConverter<VotingSessionType, String> {
    @Override
    public String convertToDatabaseColumn(VotingSessionType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case ACTIVE -> "active";
            case CLOSED -> "closed";
            default -> "pending";
        };
    }

    @Override
    public VotingSessionType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "active" -> VotingSessionType.ACTIVE;
            case "closed" -> VotingSessionType.CLOSED;
            default -> VotingSessionType.PENDING;
        };
    }

}
