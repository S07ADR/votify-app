package com.openpaw.votify.factory.projectFactory;

import com.openpaw.votify.entity.projectEntity.FieldProject;
import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.Project;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

class FieldProjectFactoryTest {

    @Test
    void shouldCreateFieldProjectFromSourceProject() {
        GenericProject source = new GenericProject();
        source.setId(UUID.randomUUID());
        source.setTitle("Title");
        source.setDescription("Description");

        FieldProjectFactory factory = new FieldProjectFactory();

        Project result = factory.create(source);

        assertInstanceOf(FieldProject.class, result);
        assertEquals(source.getId(), result.getId());
        assertEquals(source.getTitle(), result.getTitle());
        assertEquals(source.getDescription(), result.getDescription());
    }
}