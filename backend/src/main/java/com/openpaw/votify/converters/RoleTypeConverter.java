package com.openpaw.votify.converters;

import com.openpaw.votify.enums.RoleType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class RoleTypeConverter implements AttributeConverter<RoleType, String> {
    @Override
    public String convertToDatabaseColumn(RoleType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case ADMIN -> "admin";
            case JUROR -> "juror";
            case COMPETITOR -> "competitor";
            case SUPERVISOR -> "supervisor";
            case SUPERUSER -> "superuser";
            default -> "public";
        };
    }

    @Override
    public RoleType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "admin" -> RoleType.ADMIN;
            case "juror" -> RoleType.JUROR;
            case "competitor" -> RoleType.COMPETITOR;
            case "supervisor" -> RoleType.SUPERVISOR;
            case "superuser" -> RoleType.SUPERUSER;
            default -> RoleType.PUBLIC;
        };
    }
}
