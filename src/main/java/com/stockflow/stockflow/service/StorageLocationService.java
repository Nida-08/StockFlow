
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.StorageLocationRequest;
import com.stockflow.stockflow.dto.StorageLocationResponse;
import com.stockflow.stockflow.dto.StorageLocationInventoryResponse;

import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.StorageLocation;
import com.stockflow.stockflow.entity.ProductStorageLocation;

import com.stockflow.stockflow.repository.AppUserRepository;
import com.stockflow.stockflow.repository.StorageLocationRepository;
import com.stockflow.stockflow.repository.ProductStorageLocationRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class StorageLocationService {

    private final StorageLocationRepository storageLocationRepository;
    private final AppUserRepository appUserRepository;
    private final ProductStorageLocationRepository assignmentRepository;

    public StorageLocationService(
            StorageLocationRepository storageLocationRepository,
            AppUserRepository appUserRepository,
            ProductStorageLocationRepository assignmentRepository) {

        this.storageLocationRepository = storageLocationRepository;
        this.appUserRepository = appUserRepository;
        this.assignmentRepository = assignmentRepository;
    }

    private AppUser getCurrentUser() {

        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));
    }

    private StorageLocation getLocationForCurrentBusiness(Integer id) {

        Integer businessId = getCurrentUser()
                .getBusiness()
                .getId();

        return storageLocationRepository
                .findByIdAndBusiness_Id(id, businessId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Storage location not found: " + id));
    }

    // CREATE LOCATION
    public StorageLocationResponse createLocation(
            StorageLocationRequest request) {

        AppUser currentUser = getCurrentUser();

        StorageLocation location = new StorageLocation();

        location.setName(request.getName());
        location.setType(request.getType());
        location.setBusiness(currentUser.getBusiness());

        StorageLocation savedLocation =
                storageLocationRepository.save(location);

        return toResponse(savedLocation);
    }

    // GET ALL LOCATIONS FOR CURRENT BUSINESS
    @Transactional(readOnly = true)
    public List<StorageLocationResponse> getAllLocations() {

        Integer businessId = getCurrentUser()
                .getBusiness()
                .getId();

        return storageLocationRepository
                .findByBusiness_Id(businessId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET INVENTORY FOR A PARTICULAR LOCATION
    @Transactional(readOnly = true)
    public List<StorageLocationInventoryResponse> getLocationInventory(
            Integer locationId) {

        StorageLocation location =
                getLocationForCurrentBusiness(locationId);

        Integer businessId = getCurrentUser()
                .getBusiness()
                .getId();

        List<ProductStorageLocation> assignments =
                assignmentRepository
                        .findByStorageLocation_IdAndProduct_Business_Id(
                                location.getId(), businessId);

        return assignments.stream()
                .map(assignment ->
                        new StorageLocationInventoryResponse(
                                assignment.getProduct().getId(),
                                assignment.getProduct().getName(),
                                location.getId(),
                                location.getName(),
                                assignment.getQuantity()
                        ))
                .toList();
    }

    // UPDATE LOCATION
    public StorageLocationResponse updateLocation(
            Integer id,
            StorageLocationRequest request) {

        StorageLocation location =
                getLocationForCurrentBusiness(id);

        location.setName(request.getName());
        location.setType(request.getType());

        StorageLocation updatedLocation =
                storageLocationRepository.save(location);

        return toResponse(updatedLocation);
    }

    // DELETE LOCATION
    public void deleteLocation(Integer id) {

        StorageLocation location =
                getLocationForCurrentBusiness(id);

        Integer businessId = getCurrentUser()
                .getBusiness()
                .getId();

        List<ProductStorageLocation> assignments =
                assignmentRepository
                        .findByStorageLocation_IdAndProduct_Business_Id(
                                location.getId(), businessId);

        boolean hasStock = assignments.stream()
                .anyMatch(assignment -> assignment.getQuantity() > 0);

        if (hasStock) {
            throw new IllegalArgumentException(
                    "Cannot delete this location because it contains stock");
        }

        // Remove empty assignments before deleting the location
        assignmentRepository.deleteAll(assignments);

        storageLocationRepository.delete(location);
    }

    // CONVERT ENTITY INTO RESPONSE DTO
    private StorageLocationResponse toResponse(
            StorageLocation location) {

        return new StorageLocationResponse(
                location.getId(),
                location.getName(),
                location.getType(),
                location.getCreatedAt()
        );
    }
}
