package com.openpaw.votify.converters;

import com.openpaw.votify.enums.VoteType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class VoteTypeConverter implements AttributeConverter<VoteType, String> {
    @Override
    public String convertToDatabaseColumn(VoteType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case GENERIC -> "generic";
            default -> "anonymous";
        };
    }

    @Override
    public VoteType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "generic" -> VoteType.GENERIC;
            default -> VoteType.ANONYMOUS;
        };
    }
}
