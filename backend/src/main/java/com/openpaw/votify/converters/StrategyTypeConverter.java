package com.openpaw.votify.converters;

import com.openpaw.votify.enums.StrategyType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class StrategyTypeConverter implements AttributeConverter<StrategyType, String> {
    @Override
    public String convertToDatabaseColumn(StrategyType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case COUNT -> "count";
            default -> "criteria";
        };
    }

    @Override
    public StrategyType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "count" -> StrategyType.COUNT;
            default -> StrategyType.CRITERIA;
        };
    }
}