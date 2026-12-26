
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.CategoryResponse;
import com.stockflow.stockflow.entity.Category;
import com.stockflow.stockflow.service.CategoryService;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // Get all categories
    @GetMapping
    public List<CategoryResponse> getAllCategories() {
        return categoryService.getAllCategories();
    }

    // Add a new category
    @PostMapping
    public CategoryResponse addCategory(
            @Valid @RequestBody Category category) {

        return categoryService.addCategory(category);
    }

    // Update an existing category
    @PutMapping("/{id}")
    public CategoryResponse updateCategory(
            @PathVariable Integer id,
            @Valid @RequestBody Category category) {

        return categoryService.updateCategory(id, category);
    }

    // Delete a category
    @DeleteMapping("/{id}")
    public void deleteCategory(@PathVariable Integer id) {
        categoryService.deleteCategory(id);
    }
}
