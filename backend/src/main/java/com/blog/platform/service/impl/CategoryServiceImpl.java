package com.blog.platform.service.impl;

import com.blog.platform.dto.CategoryRequest;
import com.blog.platform.dto.SubCategoryRequest;
import com.blog.platform.exception.BadRequestException;
import com.blog.platform.exception.DuplicateResourceException;
import com.blog.platform.exception.ResourceNotFoundException;
import com.blog.platform.model.entity.Category;
import com.blog.platform.model.entity.SubCategory;
import com.blog.platform.repository.BlogRepository;
import com.blog.platform.repository.CategoryRepository;
import com.blog.platform.repository.SubCategoryRepository;
import com.blog.platform.service.CategoryService;
import com.blog.platform.util.ValidationUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final SubCategoryRepository subCategoryRepository;
    private final BlogRepository blogRepository;
    private final ValidationUtil validationUtil;

    public CategoryServiceImpl(CategoryRepository categoryRepository,
                               SubCategoryRepository subCategoryRepository,
                               BlogRepository blogRepository,
                               ValidationUtil validationUtil) {
        this.categoryRepository = categoryRepository;
        this.subCategoryRepository = subCategoryRepository;
        this.blogRepository = blogRepository;
        this.validationUtil = validationUtil;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Category getCategoryBySlug(String slug) {
        return categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + slug));
    }

    @Override
    public Category createCategory(CategoryRequest request) {
        String name = request.getName().trim();
        if (categoryRepository.existsByName(name)) {
            throw new DuplicateResourceException("Category name already exists");
        }
        String slug = validationUtil.toSlug(name);
        if (categoryRepository.existsBySlug(slug)) {
            throw new DuplicateResourceException("Category with slug '" + slug + "' already exists");
        }
        Category category = new Category(null, name, slug, request.getDescription());
        return categoryRepository.save(category);
    }

    @Override
    public Category updateCategory(Long id, CategoryRequest request) {
        Category category = getCategoryById(id);
        if (request.getName() != null && !request.getName().isBlank()) {
            String newName = request.getName().trim();
            String newSlug = validationUtil.toSlug(newName);
            if (!newName.equalsIgnoreCase(category.getName())
                    && categoryRepository.existsByName(newName)) {
                throw new DuplicateResourceException("Category name already exists");
            }
            if (!newSlug.equals(category.getSlug())
                    && categoryRepository.existsBySlug(newSlug)) {
                throw new DuplicateResourceException("Category with slug '" + newSlug + "' already exists");
            }
            category.setName(newName);
            category.setSlug(newSlug);
        }
        if (request.getDescription() != null) {
            category.setDescription(request.getDescription());
        }
        return categoryRepository.save(category);
    }

    @Override
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);
        if (blogRepository.existsByCategoryId(id)) {
            throw new BadRequestException("Cannot delete category '" + category.getName()
                    + "' because articles are still assigned to it. Move or delete those articles first.");
        }
        categoryRepository.delete(category);
    }

    @Override
    public SubCategory addSubCategory(Long categoryId, SubCategoryRequest request) {
        Category category = getCategoryById(categoryId);
        String name = request.getName().trim();
        String slug = validationUtil.toSlug(name);
        if (subCategoryRepository.existsByCategoryIdAndNameIgnoreCase(categoryId, name)) {
            throw new DuplicateResourceException("Sub-category '" + name + "' already exists in " + category.getName());
        }
        if (subCategoryRepository.existsByCategoryIdAndSlug(categoryId, slug)) {
            throw new DuplicateResourceException("Sub-category slug '" + slug + "' already exists in " + category.getName());
        }
        SubCategory sub = new SubCategory(null, name, slug,
                request.getDescription() != null ? request.getDescription().trim() : "", category);
        return subCategoryRepository.save(sub);
    }

    @Override
    public void deleteSubCategory(Long subCategoryId) {
        SubCategory sub = subCategoryRepository.findById(subCategoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Sub-category not found with ID: " + subCategoryId));
        Category category = sub.getCategory();
        if (category != null) {
            // Removing from the collection lets orphanRemoval delete the row without
            // conflicting with the cascade on the parent Category.
            category.getSubCategories().removeIf(s -> s.getId() != null && s.getId().equals(subCategoryId));
        } else {
            subCategoryRepository.delete(sub);
        }
    }
}
