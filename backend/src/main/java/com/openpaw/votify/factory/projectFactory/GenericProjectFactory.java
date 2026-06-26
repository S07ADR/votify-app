package com.openpaw.votify.factory.projectFactory;

import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.ProjectType;
import org.springframework.stereotype.Component;

import static com.openpaw.votify.enums.ProjectType.GENERIC;

@Component
public class GenericProjectFactory extends ProjectFactory {

    @Override
    public ProjectType getType() { return GENERIC; }

    @Override
    public Project create(Project source) {
        return GenericProject.builder()
                .id(source.getId())
                .title(source.getTitle())
                .description(source.getDescription())
                .createdAt(source.getCreatedAt())
                .eventId(source.getEventId())
                .type(this.getType())
                .build();
    }
}
