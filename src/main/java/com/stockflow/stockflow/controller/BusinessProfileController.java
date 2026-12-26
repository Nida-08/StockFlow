
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.BusinessProfileUpdateRequest;
import com.stockflow.stockflow.service.BusinessProfileService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings/business")
public class BusinessProfileController {

    private final BusinessProfileService businessProfileService;

    public BusinessProfileController(
            BusinessProfileService businessProfileService) {
        this.businessProfileService = businessProfileService;
    }

    @PutMapping
    public ResponseEntity<String> updateBusinessName(
            Authentication authentication,
            @Valid @RequestBody BusinessProfileUpdateRequest request) {

        String updatedName = businessProfileService.updateBusinessName(
                authentication.getName(), request);

        return ResponseEntity.ok(
                "Business name updated to: " + updatedName);
    }
}
