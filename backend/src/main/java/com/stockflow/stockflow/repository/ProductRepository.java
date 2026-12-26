
package com.stockflow.stockflow.repository;

import com.stockflow.stockflow.entity.Product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {

    // Get products belonging to one business
    List<Product> findByBusinessId(Integer businessId);

    // Find one product belonging to a particular business
    Optional<Product> findByIdAndBusinessId(Integer id, Integer businessId);

    // Search products within one business
    List<Product> findByBusinessIdAndNameContainingIgnoreCase(
            Integer businessId, String name);

    // Find products by category within one business
    List<Product> findByBusinessIdAndCategoryId(
            Integer businessId, Integer categoryId);

    // Find products by quantity within one business
    List<Product> findByBusinessIdAndQuantity(
            Integer businessId, Integer quantity);

    // Find low-stock products within one business
    @Query("SELECT p FROM Product p WHERE p.business.id = :businessId " +
           "AND p.quantity <= p.lowStockThreshold")
    List<Product> findLowStockProductsByBusinessId(
            @Param("businessId") Integer businessId);

    // Check whether a category is used by any product in a business
    boolean existsByBusinessIdAndCategoryId(
            Integer businessId, Integer categoryId);
}
