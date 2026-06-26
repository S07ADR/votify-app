package com.openpaw.votify.converters;

import com.openpaw.votify.enums.CriterionType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class CriterionTypeConverter implements AttributeConverter<CriterionType, String> {
    @Override
    public String convertToDatabaseColumn(CriterionType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case MULTIPLE_CHOICE -> "multiple_choice";
            case SINGLE_CHOICE -> "single_choice";
            case NUMERIC -> "numeric";
        };
    }

    @Override
    public CriterionType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "multiple_choice" -> CriterionType.MULTIPLE_CHOICE;
            case "single_choice" -> CriterionType.SINGLE_CHOICE;
            default -> CriterionType.NUMERIC;
        };
    }
}
