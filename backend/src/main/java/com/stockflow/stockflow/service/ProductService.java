
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.entity.Product;
import com.stockflow.stockflow.entity.Category;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.repository.ProductRepository;
import com.stockflow.stockflow.repository.CategoryRepository;
import com.stockflow.stockflow.repository.AppUserRepository;
import com.stockflow.stockflow.repository.ProductStorageLocationRepository;
import com.stockflow.stockflow.exception.ProductNotFoundException;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final AppUserRepository appUserRepository;
    private final ProductStorageLocationRepository productStorageLocationRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            AppUserRepository appUserRepository,
            ProductStorageLocationRepository productStorageLocationRepository) {

        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.appUserRepository = appUserRepository;
        this.productStorageLocationRepository = productStorageLocationRepository;
    }

    // Get the currently logged-in user
    private AppUser getCurrentUser() {

        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));
    }

    // Get all products belonging to the current business
    public List<Product> getAllProducts() {

        Integer businessId = getCurrentUser().getBusiness().getId();

        return productRepository.findByBusinessId(businessId);
    }

    // Get one product belonging to the current business
    public Product getProductById(Integer id) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        return productRepository
                .findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    // Get products by category
    public List<Product> getProductsByCategory(Integer categoryId) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        return productRepository.findByBusinessIdAndCategoryId(
                businessId, categoryId);
    }

    // Search products by name
    public List<Product> searchProducts(String name) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        return productRepository.findByBusinessIdAndNameContainingIgnoreCase(
                businessId, name);
    }

    // Get low-stock products
    public List<Product> getLowStockProducts() {

        Integer businessId = getCurrentUser().getBusiness().getId();

        return productRepository.findLowStockProductsByBusinessId(businessId);
    }

    // Get out-of-stock products
    public List<Product> getOutOfStockProducts() {

        Integer businessId = getCurrentUser().getBusiness().getId();

        return productRepository.findByBusinessIdAndQuantity(businessId, 0);
    }

    // Add a product to the current business
    public Product addProduct(Product product) {

        AppUser currentUser = getCurrentUser();

        Integer businessId = currentUser.getBusiness().getId();

        if (product.getCategory() != null) {

            Integer categoryId = product.getCategory().getId();

            if (categoryId == null) {
                throw new IllegalArgumentException("Category ID is required");
            }

            Category category = categoryRepository
                    .findByIdAndBusinessId(categoryId, businessId)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Category not found for your business with ID: "
                                            + categoryId));

            product.setCategory(category);
        }

        product.setBusiness(currentUser.getBusiness());

        return productRepository.save(product);
    }

    // Update a product while protecting allocated stock
    @Transactional
    public Product updateProduct(Integer id, Product updatedProduct) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        Product existingProduct = productRepository
                .findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ProductNotFoundException(id));

        // Calculate total quantity assigned to storage locations
        int allocatedQuantity = productStorageLocationRepository
                .findByProduct_IdAndProduct_Business_Id(id, businessId)
                .stream()
                .mapToInt(assignment -> assignment.getQuantity())
                .sum();

        // Prevent stock from falling below allocated quantity
        if (updatedProduct.getQuantity() < allocatedQuantity) {

            throw new IllegalArgumentException(
                    "Stock cannot be reduced below allocated quantity. "
                    + "Allocated quantity: " + allocatedQuantity
                    + ", minimum allowed stock: " + allocatedQuantity);
        }

        existingProduct.setName(updatedProduct.getName());
        existingProduct.setDescription(updatedProduct.getDescription());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setQuantity(updatedProduct.getQuantity());
        existingProduct.setLowStockThreshold(
                updatedProduct.getLowStockThreshold());

        if (updatedProduct.getCategory() != null) {

            Integer categoryId = updatedProduct.getCategory().getId();

            if (categoryId == null) {
                throw new IllegalArgumentException("Category ID is required");
            }

            Category category = categoryRepository
                    .findByIdAndBusinessId(categoryId, businessId)
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Category not found for your business with ID: "
                                            + categoryId));

            existingProduct.setCategory(category);

        } else {
            existingProduct.setCategory(null);
        }

        return productRepository.save(existingProduct);
    }

    // Delete a product belonging to the current business
    public void deleteProduct(Integer id) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        Product existingProduct = productRepository
                .findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ProductNotFoundException(id));

        productRepository.delete(existingProduct);
    }
}
