
package com.stockflow.stockflow.repository;

import com.stockflow.stockflow.entity.StorageLocation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StorageLocationRepository
        extends JpaRepository<StorageLocation, Integer> {

    // Find all locations belonging to a business
    List<StorageLocation> findByBusiness_Id(Integer businessId);

    // Find one location belonging to a particular business
    Optional<StorageLocation> findByIdAndBusiness_Id(
            Integer id,
            Integer businessId
    );
}
