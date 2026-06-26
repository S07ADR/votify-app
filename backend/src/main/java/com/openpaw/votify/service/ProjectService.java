package com.openpaw.votify.service;

import com.openpaw.votify.entity.projectEntity.HackathonProject;
import com.openpaw.votify.enums.ProjectType;
import com.openpaw.votify.factory.projectFactory.ProjectFactory;
import com.openpaw.votify.dto.ProjectPayload;
import com.openpaw.votify.entity.CategoryProject;
import com.openpaw.votify.entity.projectEntity.FieldProject;
import com.openpaw.votify.entity.projectEntity.GenericProject;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.openpaw.votify.enums.ProjectType.*;

@Service
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private CategoryProjectService categoryProjectService;

    private Map<ProjectType, ProjectFactory> projectFactories;

    public ProjectService(List<ProjectFactory> projectFactories) {
        this.projectFactories = projectFactories.stream().collect(Collectors.toMap(ProjectFactory::getType, f -> f));
    }

    public Project createWithFactory(ProjectType type, Project project) {
        ProjectFactory factory = projectFactories.get(type);
        return factory.create(project);
    }

    public List<Project> getAllProjects() { return projectRepository.findAll(); }

    public List<GenericProject> getAllGenericProjects() {
        return projectRepository.findAllByType(GENERIC)
                .stream().map(project -> (GenericProject) createWithFactory(GENERIC, project)).toList();
    }

    public List<FieldProject> getAllFieldProjects() {
        return projectRepository.findAllByType(FIELD)
                .stream().map(project -> (FieldProject) createWithFactory(FIELD, project)).toList();
    }

    public List<HackathonProject> getAllHackathonProjects() {
        return projectRepository.findAllByType(HACKATHON)
                .stream().map(project -> (HackathonProject) createWithFactory(HACKATHON, project)).toList();
    }

    public Project getProjectById(UUID id) {
        return projectRepository.findById(id).orElseThrow();
    }

    public Project addProject(Project project) {
        return projectRepository.save(project);
    }

    public Project createProject(ProjectPayload payload, UUID eventId) {
        ProjectType type = payload.getType() != null ? payload.getType() : ProjectType.GENERIC;

        GenericProject source = GenericProject.builder()
                .title(payload.getTitle())
                .description(payload.getDescription())
                .createdAt(LocalDateTime.now())
                .eventId(eventId)
                .type(type)
                .build();

        Project saved = addProject(createWithFactory(type, source));

        if (payload.getCategoryId() != null) {
            categoryProjectService.addCategoryProject(
                    CategoryProject.builder()
                            .projectId(saved.getId())
                            .categoryId(payload.getCategoryId())
                            .build());
        }

        return saved;
    }

    public Project modifyProject(UUID id, Project update) {
            Project project = projectRepository.findById(id).orElseThrow();
            update.setId(project.getId());
            Project updatedProject = createWithFactory(update.getType(), update);
            return projectRepository.save(updatedProject);
        }

        public Project modifyProject(UUID id, ProjectPayload payload) {
        Project existing = getProjectById(id);
        ProjectType type = payload.getType() != null ? payload.getType() : existing.getType();

        GenericProject update = GenericProject.builder()
                .title(payload.getTitle())
                .description(payload.getDescription())
                .createdAt(existing.getCreatedAt())
                .eventId(existing.getEventId())
                .type(type)
                .build();

        return modifyProject(id, update);
    }

    public Project removeProject(UUID id) {
        Project project = projectRepository.findById(id).orElseThrow();
        projectRepository.deleteById(id);
        return project;
    }

    public List<Project> getProjectsByCategoryId(UUID categoryId) {
        return categoryProjectService.getProjectsByCategoryId(categoryId)
                .stream()
                .map(this::getProjectById)
                .toList();
    }

    public String findTitleById(UUID pId) { return projectRepository.findTitleById(pId); }
}
