
package com.stockflow.stockflow.repository;

import com.stockflow.stockflow.entity.StockMovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockMovementRepository
        extends JpaRepository<StockMovement, Integer> {

    // Find movements for a particular product
    List<StockMovement> findByProductId(Integer productId);

    // Find movements belonging to a particular business
    List<StockMovement> findByProduct_Business_Id(Integer businessId);

    // Find movements for a product within a particular business
    List<StockMovement> findByProduct_IdAndProduct_Business_Id(
            Integer productId,
            Integer businessId
    );
}
