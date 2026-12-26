
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.entity.StockMovement;
import com.stockflow.stockflow.entity.StockMovementRequest;
import com.stockflow.stockflow.service.StockMovementService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-movements")
@CrossOrigin(origins = "http://localhost:5173")
public class StockMovementController {

    private final StockMovementService stockMovementService;

    public StockMovementController(
            StockMovementService stockMovementService) {
        this.stockMovementService = stockMovementService;
    }

    // Add stock or remove stock
    @PostMapping
    public StockMovement addMovement(
            @RequestBody StockMovementRequest request) {
        return stockMovementService.addMovement(request);
    }

    // Get all stock movement records
    @GetMapping
    public List<StockMovement> getAllMovements() {
        return stockMovementService.getAllMovements();
    }

    // Get stock movement history for a product
    @GetMapping("/{productId}")
    public List<StockMovement> getMovementsByProductId(
            @PathVariable Integer productId) {
        return stockMovementService.getMovementsByProductId(productId);
    }

    // Adjust stock according to actual physical quantity
    @PostMapping("/adjust")
    public StockMovement adjustStock(
            @RequestBody StockMovementRequest request) {
        return stockMovementService.adjustStock(request);
    }

    // Transfer stock between storage locations
    @PostMapping("/transfer")
    public StockMovement transferStock(
            @RequestBody StockMovementRequest request) {
        return stockMovementService.transferStock(request);
    }
}
