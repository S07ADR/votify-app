package com.openpaw.votify.factory.projectFactory;

import com.openpaw.votify.enums.ProjectType;
import com.openpaw.votify.factory.Factory;
import com.openpaw.votify.entity.projectEntity.Project;

public abstract class ProjectFactory implements Factory<Project, ProjectType> {

    @Override
    public abstract ProjectType getType();

    @Override
    public abstract Project create(Project source);
}
