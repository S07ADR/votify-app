package com.openpaw.votify.service;

import com.openpaw.votify.entity.Category;
import com.openpaw.votify.repository.CategoryRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private CategoryProjectService categoryProjectService;

    @Autowired
    private VotingSessionService votingSessionService;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(UUID id) {
        return categoryRepository.findById(id).orElseThrow();
    }

    public Category addCategory(Category category) {
        return categoryRepository.save(category);
    }

    public Category updateCategory(UUID id, Category update) {
        Category category = categoryRepository.findById(id).orElseThrow();
        Category updatedcategory = new Category(category.getId(), update.getName(), update.getCreatedAt(), update.getEventId());
        return categoryRepository.save(updatedcategory);
    }

    public Category deleteCategory(UUID id) {
        Category category = categoryRepository.findById(id).orElseThrow();
        categoryRepository.deleteById(id);
        return category;
    }

    /** Cascade delete: criteria → scales → voting sessions → category */
    @Transactional
    public Category deleteCategoryWithCascade(UUID id) {
        Category category = categoryRepository.findById(id).orElseThrow();
        votingSessionService.removeAllByCategoryId(id);
        categoryRepository.deleteById(id);
        return category;
    }

    public List<UUID> findAllIdByEventId(UUID eventId) { return categoryRepository.findAllIdByEventId(eventId); }

    public List<Category> getCategoriesByEventId(UUID eventId) { return categoryRepository.findAllByEventId(eventId); }
}
