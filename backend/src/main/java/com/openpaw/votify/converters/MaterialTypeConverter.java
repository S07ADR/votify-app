package com.openpaw.votify.converters;

import com.openpaw.votify.enums.MaterialType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class MaterialTypeConverter implements AttributeConverter<MaterialType, String> {
    @Override
    public String convertToDatabaseColumn(MaterialType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case DOCUMENT -> "document";
            case VIDEO -> "video";
            case IMAGE -> "image";
            default -> "other";
        };
    }

    @Override
    public MaterialType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "document" -> MaterialType.DOCUMENT;
            case "video" -> MaterialType.VIDEO;
            case "image" -> MaterialType.IMAGE;
            default -> MaterialType.OTHER;
        };
    }
}
