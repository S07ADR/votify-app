package com.openpaw.votify.converters;

import com.openpaw.votify.enums.ProjectType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class ProjectTypeConverter implements AttributeConverter<ProjectType, String> {
    @Override
    public String convertToDatabaseColumn(ProjectType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case HACKATHON -> "hackathon";
            case FIELD -> "field";
            default -> "generic";
        };
    }

    @Override
    public ProjectType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "hackathon" -> ProjectType.HACKATHON;
            case "field" -> ProjectType.FIELD;
            default -> ProjectType.GENERIC;
        };
    }
}
