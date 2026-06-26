package com.openpaw.votify.service;

import com.openpaw.votify.entity.CategoryProject;
import com.openpaw.votify.repository.CategoryProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryProjectService {

    @Autowired
    private CategoryProjectRepository categoryProjectRepository;

    public List<CategoryProject> getAllCategoryProjects() {
        return categoryProjectRepository.findAll();
    }

    public CategoryProject getCategoryProjectById(UUID id) {
        return categoryProjectRepository.findById(id).orElseThrow();
    }

    public List<CategoryProject> getCategoryProjectsByCategoryId(UUID categoryId) {
        return categoryProjectRepository.findAllByCategoryId(categoryId);
    }

    public List<CategoryProject> getCategoryProjectsByProjectId(UUID projectId) {
        return categoryProjectRepository.findAllByProjectId(projectId);
    }

    public CategoryProject addCategoryProject(CategoryProject categoryProject) {
        return categoryProjectRepository.save(categoryProject);
    }

    public CategoryProject removeCategoryProject(UUID id) {
        CategoryProject categoryProject = categoryProjectRepository.findById(id).orElseThrow();
        categoryProjectRepository.deleteById(id);
        return categoryProject;
    }

    public List<UUID> getProjectsByCategoryId(UUID categoryId) {
        return categoryProjectRepository.findAllProjectIdByCategoryId(categoryId);
    }
}
