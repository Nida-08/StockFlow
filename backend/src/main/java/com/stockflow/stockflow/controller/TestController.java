
package com.stockflow.stockflow.controller;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/api/test")
    public String test() {
        return "Welcome to StockFlow!";
    }

    @GetMapping("/api/status")
    public Map<String, String> getStatus() {
        return Map.of(
            "project", "StockFlow",
            "status", "Running",
            "message", "Inventory management system"
        );
    }
}
