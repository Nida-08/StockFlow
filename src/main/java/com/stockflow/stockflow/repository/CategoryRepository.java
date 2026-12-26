
package com.stockflow.stockflow.repository;

import com.stockflow.stockflow.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Integer> {

    @Query("""
        SELECT c FROM Category c
        WHERE c.business.id = :businessId
        """)
    List<Category> findByBusinessId(@Param("businessId") Integer businessId);

    @Query("""
        SELECT c FROM Category c
        WHERE c.id = :categoryId
        AND c.business.id = :businessId
        """)
    Optional<Category> findByIdAndBusinessId(
            @Param("categoryId") Integer categoryId,
            @Param("businessId") Integer businessId
    );

    boolean existsByParentCategory_IdAndBusiness_Id(
            Integer parentCategoryId,
            Integer businessId
    );

    @Query("""
        SELECT COUNT(c) > 0
        FROM Category c
        WHERE LOWER(c.name) = LOWER(:name)
        AND c.business.id = :businessId
        AND (
            (:parentId IS NULL AND c.parentCategory IS NULL)
            OR c.parentCategory.id = :parentId
        )
        """)
    boolean existsDuplicate(
            @Param("name") String name,
            @Param("parentId") Integer parentId,
            @Param("businessId") Integer businessId
    );

    @Query("""
        SELECT COUNT(c) > 0
        FROM Category c
        WHERE LOWER(c.name) = LOWER(:name)
        AND c.id <> :categoryId
        AND c.business.id = :businessId
        AND (
            (:parentId IS NULL AND c.parentCategory IS NULL)
            OR c.parentCategory.id = :parentId
        )
        """)
    boolean existsDuplicateExcludingId(
            @Param("name") String name,
            @Param("parentId") Integer parentId,
            @Param("categoryId") Integer categoryId,
            @Param("businessId") Integer businessId
    );
}
