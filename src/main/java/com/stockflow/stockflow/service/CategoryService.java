
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.CategoryResponse;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.Business;
import com.stockflow.stockflow.entity.Category;
import com.stockflow.stockflow.repository.AppUserRepository;
import com.stockflow.stockflow.repository.CategoryRepository;
import com.stockflow.stockflow.repository.ProductRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AppUserRepository appUserRepository;
    private final ProductRepository productRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            AppUserRepository appUserRepository,
            ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.appUserRepository = appUserRepository;
        this.productRepository = productRepository;
    }

    // Get the business of the currently logged-in user
    private Business getCurrentBusiness() {

        String username = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Logged-in user not found"));

        if (user.getBusiness() == null) {
            throw new IllegalArgumentException(
                    "User is not associated with a business");
        }

        return user.getBusiness();
    }

    // Get all categories belonging to the current business
    public List<CategoryResponse> getAllCategories() {

        Integer businessId = getCurrentBusiness().getId();

        return categoryRepository.findByBusinessId(businessId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Add a new category
    public CategoryResponse addCategory(Category category) {

        Business business = getCurrentBusiness();
        Integer businessId = business.getId();

        Integer parentId = null;

        if (category.getParentCategory() != null) {

            Integer requestedParentId =
                    category.getParentCategory().getId();

            if (requestedParentId == null) {
                throw new IllegalArgumentException(
                        "Parent category ID is required");
            }

            Category parentCategory =
                    categoryRepository.findByIdAndBusinessId(
                            requestedParentId, businessId)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Parent category not found in your business"));

            parentId = parentCategory.getId();
            category.setParentCategory(parentCategory);
        }

        if (categoryRepository.existsDuplicate(
                category.getName(), parentId, businessId)) {
            throw new IllegalArgumentException(
                    "Category already exists under this parent");
        }

        category.setBusiness(business);

        Category savedCategory = categoryRepository.save(category);

        return toResponse(savedCategory);
    }

    // Update an existing category
    public CategoryResponse updateCategory(
            Integer id, Category updatedCategory) {

        Integer businessId = getCurrentBusiness().getId();

        Category existingCategory =
                categoryRepository.findByIdAndBusinessId(id, businessId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Category not found with ID: " + id));

        existingCategory.setName(updatedCategory.getName());

        if (updatedCategory.getParentCategory() != null) {

            Integer requestedParentId =
                    updatedCategory.getParentCategory().getId();

            if (requestedParentId == null) {
                throw new IllegalArgumentException(
                        "Parent category ID is required");
            }

            if (id.equals(requestedParentId)) {
                throw new IllegalArgumentException(
                        "A category cannot be its own parent");
            }

            Category parentCategory =
                    categoryRepository.findByIdAndBusinessId(
                            requestedParentId, businessId)
                            .orElseThrow(() ->
                                    new IllegalArgumentException(
                                            "Parent category not found in your business"));

            Category currentParent = parentCategory;

            while (currentParent != null) {

                if (id.equals(currentParent.getId())) {
                    throw new IllegalArgumentException(
                            "Circular category relationship is not allowed");
                }

                currentParent = currentParent.getParentCategory();
            }

            existingCategory.setParentCategory(parentCategory);
        }

        Integer parentId =
                existingCategory.getParentCategory() == null
                        ? null
                        : existingCategory.getParentCategory().getId();

        if (categoryRepository.existsDuplicateExcludingId(
                existingCategory.getName(),
                parentId,
                id,
                businessId)) {

            throw new IllegalArgumentException(
                    "Category already exists under this parent");
        }

        return toResponse(categoryRepository.save(existingCategory));
    }

    // Delete a category
    public void deleteCategory(Integer id) {

        Integer businessId = getCurrentBusiness().getId();

        Category category =
                categoryRepository.findByIdAndBusinessId(id, businessId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Category not found with ID: " + id));

        // Prevent deleting categories that have subcategories
        if (categoryRepository.existsByParentCategory_IdAndBusiness_Id(
                id, businessId)) {
            throw new IllegalArgumentException(
                    "Cannot delete category because it has subcategories");
        }

        // Prevent deleting categories assigned to products
        if (productRepository.existsByBusinessIdAndCategoryId(
                businessId, id)) {
            throw new IllegalArgumentException(
                    "Cannot delete category because products are assigned to it");
        }

        categoryRepository.delete(category);
    }

    // Convert Category entity into a safe response
    private CategoryResponse toResponse(Category category) {

        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getParentCategory() == null
                        ? null
                        : category.getParentCategory().getId()
        );
    }
}
