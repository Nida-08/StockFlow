
package com.stockflow.stockflow.repository;

import com.stockflow.stockflow.entity.ProductStorageLocation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductStorageLocationRepository
        extends JpaRepository<ProductStorageLocation, Integer> {

    List<ProductStorageLocation>
            findByProduct_IdAndProduct_Business_Id(
                    Integer productId, Integer businessId);

    List<ProductStorageLocation>
            findByProduct_Business_Id(Integer businessId);

    Optional<ProductStorageLocation>
            findByProduct_IdAndStorageLocation_IdAndProduct_Business_Id(
                    Integer productId,
                    Integer storageLocationId,
                    Integer businessId);

    // Get inventory assigned to a particular location
    List<ProductStorageLocation>
            findByStorageLocation_IdAndProduct_Business_Id(
                    Integer storageLocationId,
                    Integer businessId);
}
