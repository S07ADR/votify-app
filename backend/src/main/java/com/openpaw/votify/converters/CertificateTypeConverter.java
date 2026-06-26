package com.openpaw.votify.converters;

import com.openpaw.votify.enums.CertificateType;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class CertificateTypeConverter implements AttributeConverter<CertificateType, String> {

    @Override
    public String convertToDatabaseColumn(CertificateType attribute) {
        if (attribute == null) {
            return null;
        }
        return switch (attribute) {
            case PRIZE ->
                "prize";
            default ->
                "participation";
        };
    }

    @Override
    public CertificateType convertToEntityAttribute(String dbData) {
        if (dbData == null) {
            return null;
        }
        return switch (dbData) {
            case "prize" ->
                CertificateType.PRIZE;
            default ->
                CertificateType.PARTICIPATION;
        };
    }
}
