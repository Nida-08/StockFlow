
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.ProductStorageRequest;
import com.stockflow.stockflow.dto.ProductStorageResponse;
import com.stockflow.stockflow.service.ProductStorageService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/product-storage")
public class ProductStorageController {

    private final ProductStorageService productStorageService;

    public ProductStorageController(
            ProductStorageService productStorageService) {
        this.productStorageService = productStorageService;
    }

    @PostMapping
    public ResponseEntity<ProductStorageResponse> assignProduct(
            @Valid @RequestBody ProductStorageRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productStorageService.assignProduct(request));
    }

    @GetMapping("/product/{productId}")
    public List<ProductStorageResponse> getProductLocations(
            @PathVariable Integer productId) {

        return productStorageService.getProductLocations(productId);
    }
}
