package com.openpaw.votify.factory.projectFactory;

import com.openpaw.votify.entity.projectEntity.HackathonProject;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.enums.ProjectType;

public class HackathonProjectFactory extends ProjectFactory {
    @Override
    public ProjectType getType() {
        return ProjectType.HACKATHON;
    }

    @Override
    public Project create(Project source) {
        return HackathonProject.builder()
                .id(source.getId())
                .title(source.getTitle())
                .description(source.getDescription())
                .createdAt(source.getCreatedAt())
                .eventId(source.getEventId())
                .type(this.getType())
                .build();
    }
}
