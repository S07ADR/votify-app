package com.openpaw.votify.dto;

import com.openpaw.votify.enums.ProjectType;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
public class ProjectPayload {
    private String title;
    private String description;
    private ProjectType type;
    private UUID categoryId;
}
