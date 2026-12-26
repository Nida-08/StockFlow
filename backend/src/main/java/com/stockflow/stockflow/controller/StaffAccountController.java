
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.EmployeeCreateRequest;
import com.stockflow.stockflow.dto.RegisterResponse;
import com.stockflow.stockflow.service.StaffAccountService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/employees")
public class StaffAccountController {

    private final StaffAccountService staffAccountService;

    public StaffAccountController(
            StaffAccountService staffAccountService) {
        this.staffAccountService = staffAccountService;
    }

    // Owner creates a Manager or Employee account
    @PostMapping
    public ResponseEntity<RegisterResponse> createUser(
            @Valid @RequestBody EmployeeCreateRequest request) {

        RegisterResponse response =
                staffAccountService.createUser(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
