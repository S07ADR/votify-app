package com.openpaw.votify.converters;

import com.openpaw.votify.enums.VotingType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class VotingTypeConverter implements AttributeConverter<VotingType, String> {

    @Override
    public String convertToDatabaseColumn(VotingType attribute) {
        if (attribute == null) return null;
        return switch (attribute) {
            case JURY_BASED -> "jury_based";
            case SCORE_JURY_BASED -> "score_jury_based";
            default -> "score_based";
        };
    }

    @Override
    public VotingType convertToEntityAttribute(String dbData) {
        if (dbData == null) return null;
        return switch (dbData) {
            case "jury_based" -> VotingType.JURY_BASED;
            case "score_jury_based" -> VotingType.SCORE_JURY_BASED;
            default -> VotingType.SCORE_BASED;
        };
    }
}
