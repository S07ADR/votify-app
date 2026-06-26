package com.openpaw.votify.controller;

import com.openpaw.votify.entity.Category;
import com.openpaw.votify.entity.projectEntity.Project;
import com.openpaw.votify.service.CategoryService;
import com.openpaw.votify.service.ProjectService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @Autowired
    private ProjectService projectService;

    @GetMapping
    @Transactional
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/{id}")
    @Transactional
    public ResponseEntity<Category> getCategoryById(@PathVariable UUID id) {
        return ResponseEntity.ok(categoryService.getCategoryById(id));
    }

    @GetMapping("/{categoryId}/projects")
    @Transactional
    public ResponseEntity<List<Project>> getProjectsByCategory(@PathVariable UUID categoryId) {
        return ResponseEntity.ok(projectService.getProjectsByCategoryId(categoryId));
    }

    @PostMapping
    public ResponseEntity<Category> addCategory(@RequestBody Category category) {
        return ResponseEntity.status(201).body(categoryService.addCategory(category));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Category> updateCategory(@PathVariable UUID id, @RequestBody Category category) {
        return ResponseEntity.ok(categoryService.updateCategory(id, category));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Category> deleteCategory(@PathVariable UUID id) {
        return ResponseEntity.ok(categoryService.deleteCategory(id));
    }

    @DeleteMapping("/{id}/cascade")
    public ResponseEntity<Category> deleteCategoryWithCascade(@PathVariable UUID id) {
        return ResponseEntity.ok(categoryService.deleteCategoryWithCascade(id));
    }
}
