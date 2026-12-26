
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.ProductStorageRequest;
import com.stockflow.stockflow.dto.ProductStorageResponse;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.Product;
import com.stockflow.stockflow.entity.ProductStorageLocation;
import com.stockflow.stockflow.entity.StorageLocation;
import com.stockflow.stockflow.repository.AppUserRepository;
import com.stockflow.stockflow.repository.ProductRepository;
import com.stockflow.stockflow.repository.ProductStorageLocationRepository;
import com.stockflow.stockflow.repository.StorageLocationRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProductStorageService {

    private final ProductStorageLocationRepository assignmentRepository;
    private final ProductRepository productRepository;
    private final StorageLocationRepository locationRepository;
    private final AppUserRepository appUserRepository;

    public ProductStorageService(
            ProductStorageLocationRepository assignmentRepository,
            ProductRepository productRepository,
            StorageLocationRepository locationRepository,
            AppUserRepository appUserRepository) {

        this.assignmentRepository = assignmentRepository;
        this.productRepository = productRepository;
        this.locationRepository = locationRepository;
        this.appUserRepository = appUserRepository;
    }

    private AppUser getCurrentUser() {
        String username = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));
    }

    public ProductStorageResponse assignProduct(
            ProductStorageRequest request) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        // Find product belonging to the logged-in user's business
        Product product = productRepository
                .findByIdAndBusinessId(request.getProductId(), businessId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product not found for your business"));

        // Find storage location belonging to the same business
        StorageLocation location = locationRepository
                .findByIdAndBusiness_Id(
                        request.getStorageLocationId(), businessId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Storage location not found for your business"));

        // Find existing assignment for this product and location
        ProductStorageLocation assignment =
                assignmentRepository
                    .findByProduct_IdAndStorageLocation_IdAndProduct_Business_Id(
                        product.getId(), location.getId(), businessId)
                    .orElseGet(ProductStorageLocation::new);

        // Calculate quantities assigned to all OTHER locations
        int alreadyAssigned = assignmentRepository
                .findByProduct_IdAndProduct_Business_Id(
                        product.getId(), businessId)
                .stream()
                .filter(a -> !a.getStorageLocation().getId()
                        .equals(location.getId()))
                .mapToInt(ProductStorageLocation::getQuantity)
                .sum();

        int totalAfterAssignment =
                alreadyAssigned + request.getQuantity();

        // Prevent assigning more stock than the product actually has
        if (totalAfterAssignment > product.getQuantity()) {
            throw new IllegalArgumentException(
                    "Total assigned quantity cannot exceed product stock. "
                    + "Available quantity: "
                    + (product.getQuantity() - alreadyAssigned));
        }

        // Save or update the assignment
        assignment.setProduct(product);
        assignment.setStorageLocation(location);
        assignment.setQuantity(request.getQuantity());

        ProductStorageLocation savedAssignment =
                assignmentRepository.save(assignment);

        return toResponse(savedAssignment);
    }

    @Transactional(readOnly = true)
    public List<ProductStorageResponse> getProductLocations(
            Integer productId) {

        Integer businessId = getCurrentUser().getBusiness().getId();

        // Verify product belongs to the current business
        productRepository
                .findByIdAndBusinessId(productId, businessId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Product not found for your business"));

        return assignmentRepository
                .findByProduct_IdAndProduct_Business_Id(
                        productId, businessId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ProductStorageResponse toResponse(
            ProductStorageLocation assignment) {

        return new ProductStorageResponse(
                assignment.getId(),
                assignment.getProduct().getId(),
                assignment.getProduct().getName(),
                assignment.getStorageLocation().getId(),
                assignment.getStorageLocation().getName(),
                assignment.getStorageLocation().getType(),
                assignment.getQuantity()
        );
    }
}
