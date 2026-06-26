package com.openpaw.votify.factory.projectFactory;

import com.openpaw.votify.entity.projectEntity.FieldProject;
import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.Project;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

class GenericProjectFactoryTest {

    @Test
    void shouldCreateGenericProjectFromSourceProject() {
        FieldProject source = new FieldProject();
        source.setId(UUID.randomUUID());
        source.setTitle("Title");
        source.setDescription("Description");

        GenericProjectFactory factory = new GenericProjectFactory();

        Project result = factory.create(source);

        assertInstanceOf(GenericProject.class, result);
        assertEquals(source.getId(), result.getId());
        assertEquals(source.getTitle(), result.getTitle());
        assertEquals(source.getDescription(), result.getDescription());
    }
}