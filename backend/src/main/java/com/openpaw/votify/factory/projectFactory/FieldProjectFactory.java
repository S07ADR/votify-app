package com.openpaw.votify.factory.projectFactory;

import com.openpaw.votify.entity.projectEntity.FieldProject;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.ProjectType;
import org.springframework.stereotype.Component;

import static com.openpaw.votify.enums.ProjectType.FIELD;

@Component
public class FieldProjectFactory extends ProjectFactory {
    @Override
    public ProjectType getType() {
        return FIELD;
    }

    @Override
    public Project create(Project source) {
        return FieldProject.builder()
                .id(source.getId())
                .title(source.getTitle())
                .description(source.getDescription())
                .createdAt(source.getCreatedAt())
                .eventId(source.getEventId())
                .type(this.getType())
                .build();
    }
}
