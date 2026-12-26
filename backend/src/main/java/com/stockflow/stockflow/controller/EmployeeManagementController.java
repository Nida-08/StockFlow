
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.EmployeeResponse;
import com.stockflow.stockflow.dto.EmployeeUpdateRequest;
import com.stockflow.stockflow.dto.EmployeeRoleUpdateRequest;
import com.stockflow.stockflow.dto.EmployeeStatusUpdateRequest;
import com.stockflow.stockflow.dto.EmployeePasswordResetRequest;

import com.stockflow.stockflow.service.EmployeeManagementService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeManagementController {

    private final EmployeeManagementService employeeManagementService;

    public EmployeeManagementController(
            EmployeeManagementService employeeManagementService) {

        this.employeeManagementService = employeeManagementService;
    }

    // Get all employees
    @GetMapping
    public List<EmployeeResponse> getAllEmployees() {
        return employeeManagementService.getAllEmployees();
    }

    // Get employee by ID
    @GetMapping("/{employeeId}")
    public EmployeeResponse getEmployeeById(
            @PathVariable Integer employeeId) {

        return employeeManagementService.getEmployeeById(employeeId);
    }

    // Update employee details
    @PutMapping("/{employeeId}")
    public EmployeeResponse updateEmployee(
            @PathVariable Integer employeeId,
            @Valid @RequestBody EmployeeUpdateRequest request) {

        return employeeManagementService.updateEmployee(employeeId, request);
    }

    // Update employee role
    @PutMapping("/{employeeId}/role")
    public EmployeeResponse updateEmployeeRole(
            @PathVariable Integer employeeId,
            @Valid @RequestBody EmployeeRoleUpdateRequest request) {

        return employeeManagementService.updateEmployeeRole(employeeId, request);
    }

    // Activate or deactivate employee
    @PutMapping("/{employeeId}/status")
    public EmployeeResponse updateEmployeeStatus(
            @PathVariable Integer employeeId,
            @Valid @RequestBody EmployeeStatusUpdateRequest request) {

        return employeeManagementService.updateEmployeeStatus(employeeId, request);
    }

    // Reset employee password
    @PutMapping("/{employeeId}/reset-password")
    public EmployeeResponse resetEmployeePassword(
            @PathVariable Integer employeeId,
            @Valid @RequestBody EmployeePasswordResetRequest request) {

        return employeeManagementService.resetEmployeePassword(
                employeeId, request);
    }
}
