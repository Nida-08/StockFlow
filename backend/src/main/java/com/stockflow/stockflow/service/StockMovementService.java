
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.entity.Product;
import com.stockflow.stockflow.entity.StockMovement;
import com.stockflow.stockflow.entity.StockMovementRequest;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.ProductStorageLocation;
import com.stockflow.stockflow.entity.StorageLocation;

import com.stockflow.stockflow.repository.ProductRepository;
import com.stockflow.stockflow.repository.StockMovementRepository;
import com.stockflow.stockflow.repository.AppUserRepository;
import com.stockflow.stockflow.repository.ProductStorageLocationRepository;
import com.stockflow.stockflow.repository.StorageLocationRepository;

import com.stockflow.stockflow.exception.ProductNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@Service
@Transactional
public class StockMovementService {

    private final StockMovementRepository stockMovementRepository;
    private final ProductRepository productRepository;
    private final AppUserRepository appUserRepository;
    private final ProductStorageLocationRepository assignmentRepository;
    private final StorageLocationRepository storageLocationRepository;

    public StockMovementService(
            StockMovementRepository stockMovementRepository,
            ProductRepository productRepository,
            AppUserRepository appUserRepository,
            ProductStorageLocationRepository assignmentRepository,
            StorageLocationRepository storageLocationRepository) {

        this.stockMovementRepository = stockMovementRepository;
        this.productRepository = productRepository;
        this.appUserRepository = appUserRepository;
        this.assignmentRepository = assignmentRepository;
        this.storageLocationRepository = storageLocationRepository;
    }

    private Integer getCurrentBusinessId() {

        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        return user.getBusiness().getId();
    }

    private Product getBusinessProduct(Integer productId) {

        Integer businessId = getCurrentBusinessId();

        return productRepository
                .findByIdAndBusinessId(productId, businessId)
                .orElseThrow(() ->
                        new ProductNotFoundException(productId));
    }

    private StorageLocation getBusinessLocation(Integer locationId) {

        if (locationId == null) {
            throw new IllegalArgumentException(
                    "Storage location is required");
        }

        Integer businessId = getCurrentBusinessId();

        return storageLocationRepository
                .findByIdAndBusiness_Id(locationId, businessId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Storage location not found"));
    }

    private ProductStorageLocation getOrCreateAssignment(
            Product product,
            StorageLocation location) {

        Integer businessId = getCurrentBusinessId();

        return assignmentRepository
                .findByProduct_IdAndStorageLocation_IdAndProduct_Business_Id(
                        product.getId(),
                        location.getId(),
                        businessId)
                .orElseGet(() -> {
                    ProductStorageLocation assignment =
                            new ProductStorageLocation();

                    assignment.setProduct(product);
                    assignment.setStorageLocation(location);
                    assignment.setQuantity(0);

                    return assignment;
                });
    }

    private void saveMovement(
            Product product,
            String movementType,
            int quantity,
            StorageLocation location,
            StorageLocation source,
            StorageLocation destination) {

        StockMovement movement = new StockMovement();

        movement.setProduct(product);
        movement.setMovementType(movementType);
        movement.setQuantity(quantity);
        movement.setStorageLocation(location);
        movement.setSourceStorageLocation(source);
        movement.setDestinationStorageLocation(destination);

        stockMovementRepository.save(movement);
    }

    // Stock In and Stock Out
    public StockMovement addMovement(StockMovementRequest request) {

        Product product = getBusinessProduct(request.getProductId());

        if (request.getQuantity() == null
                || request.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        StorageLocation location =
                getBusinessLocation(request.getStorageLocationId());

        ProductStorageLocation assignment =
                getOrCreateAssignment(product, location);

        int quantity = request.getQuantity();

        if ("STOCK_IN".equalsIgnoreCase(request.getMovementType())) {

            product.setQuantity(product.getQuantity() + quantity);

            assignment.setQuantity(
                    assignment.getQuantity() + quantity);

            assignmentRepository.save(assignment);
            productRepository.save(product);

            return saveAndReturnMovement(
                    product, "STOCK_IN", quantity, location);

        } else if ("STOCK_OUT".equalsIgnoreCase(request.getMovementType())) {

            if (assignment.getQuantity() < quantity) {
                throw new IllegalArgumentException(
                        "Insufficient stock at the selected location");
            }

            if (product.getQuantity() < quantity) {
                throw new IllegalArgumentException(
                        "Insufficient total product stock");
            }

            assignment.setQuantity(
                    assignment.getQuantity() - quantity);

            product.setQuantity(product.getQuantity() - quantity);

            assignmentRepository.save(assignment);
            productRepository.save(product);

            return saveAndReturnMovement(
                    product, "STOCK_OUT", quantity, location);

        } else {
            throw new IllegalArgumentException(
                    "Invalid movement type. Use STOCK_IN or STOCK_OUT");
        }
    }

    private StockMovement saveAndReturnMovement(
            Product product,
            String movementType,
            int quantity,
            StorageLocation location) {

        StockMovement movement = new StockMovement();

        movement.setProduct(product);
        movement.setMovementType(movementType);
        movement.setQuantity(quantity);
        movement.setStorageLocation(location);

        return stockMovementRepository.save(movement);
    }

    // Adjust the physical quantity at a selected location
    public StockMovement adjustStock(StockMovementRequest request) {

        Product product = getBusinessProduct(request.getProductId());

        if (request.getActualQuantity() == null
                || request.getActualQuantity() < 0) {
            throw new IllegalArgumentException(
                    "Actual quantity cannot be negative or null");
        }

        StorageLocation location =
                getBusinessLocation(request.getStorageLocationId());

        ProductStorageLocation assignment =
                getOrCreateAssignment(product, location);

        int currentLocationQuantity = assignment.getQuantity();
        int actualQuantity = request.getActualQuantity();

        if (currentLocationQuantity == actualQuantity) {
            throw new IllegalArgumentException(
                    "Location stock is already equal to actual quantity");
        }

        int difference = actualQuantity - currentLocationQuantity;

        int newTotalQuantity = product.getQuantity() + difference;

        if (newTotalQuantity < 0) {
            throw new IllegalArgumentException(
                    "Adjustment would make total stock negative");
        }

        assignment.setQuantity(actualQuantity);
        product.setQuantity(newTotalQuantity);

        assignmentRepository.save(assignment);
        productRepository.save(product);

        StockMovement movement = new StockMovement();

        movement.setProduct(product);
        movement.setMovementType("STOCK_ADJUSTMENT");
        movement.setQuantity(Math.abs(difference));
        movement.setStorageLocation(location);

        return stockMovementRepository.save(movement);
    }

    // Transfer stock between two locations
    public StockMovement transferStock(StockMovementRequest request) {

        Product product = getBusinessProduct(request.getProductId());

        if (request.getQuantity() == null
                || request.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Transfer quantity must be greater than zero");
        }

        StorageLocation source =
                getBusinessLocation(request.getSourceStorageLocationId());

        StorageLocation destination =
                getBusinessLocation(
                        request.getDestinationStorageLocationId());

        if (source.getId().equals(destination.getId())) {
            throw new IllegalArgumentException(
                    "Source and destination locations must be different");
        }

        ProductStorageLocation sourceAssignment =
                getOrCreateAssignment(product, source);

        ProductStorageLocation destinationAssignment =
                getOrCreateAssignment(product, destination);

        int quantity = request.getQuantity();

        if (sourceAssignment.getQuantity() < quantity) {
            throw new IllegalArgumentException(
                    "Insufficient stock at the source location");
        }

        sourceAssignment.setQuantity(
                sourceAssignment.getQuantity() - quantity);

        destinationAssignment.setQuantity(
                destinationAssignment.getQuantity() + quantity);

        assignmentRepository.save(sourceAssignment);
        assignmentRepository.save(destinationAssignment);

        StockMovement movement = new StockMovement();

        movement.setProduct(product);
        movement.setMovementType("STOCK_TRANSFER");
        movement.setQuantity(quantity);
        movement.setSourceStorageLocation(source);
        movement.setDestinationStorageLocation(destination);

        return stockMovementRepository.save(movement);
    }

    // Get movements belonging only to the current business
    public List<StockMovement> getAllMovements() {

        Integer businessId = getCurrentBusinessId();

        return stockMovementRepository
                .findByProduct_Business_Id(businessId);
    }

    // Get movements for a product belonging to the current business
    public List<StockMovement> getMovementsByProductId(
            Integer productId) {

        Integer businessId = getCurrentBusinessId();

        getBusinessProduct(productId);

        return stockMovementRepository
                .findByProduct_IdAndProduct_Business_Id(
                        productId,
                        businessId
                );
    }
}
