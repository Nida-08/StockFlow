
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.StorageLocationInventoryResponse;
import com.stockflow.stockflow.dto.StorageLocationRequest;
import com.stockflow.stockflow.dto.StorageLocationResponse;
import com.stockflow.stockflow.service.StorageLocationService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/storage-locations")
@CrossOrigin(origins = "http://localhost:5173")
public class StorageLocationController {

    private final StorageLocationService storageLocationService;

    public StorageLocationController(
            StorageLocationService storageLocationService) {
        this.storageLocationService = storageLocationService;
    }

    // Create a storage location
    @PostMapping
    public StorageLocationResponse createLocation(
            @Valid @RequestBody StorageLocationRequest request) {
        return storageLocationService.createLocation(request);
    }

    // Get all storage locations
    @GetMapping
    public List<StorageLocationResponse> getAllLocations() {
        return storageLocationService.getAllLocations();
    }

    // Get products and quantities stored at a location
    @GetMapping("/{id}/inventory")
    public List<StorageLocationInventoryResponse> getLocationInventory(
            @PathVariable Integer id) {
        return storageLocationService.getLocationInventory(id);
    }

    // Update a storage location
    @PutMapping("/{id}")
    public StorageLocationResponse updateLocation(
            @PathVariable Integer id,
            @Valid @RequestBody StorageLocationRequest request) {
        return storageLocationService.updateLocation(id, request);
    }

    // Delete a storage location
    @DeleteMapping("/{id}")
    public void deleteLocation(@PathVariable Integer id) {
        storageLocationService.deleteLocation(id);
    }
}
