
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.EmployeeCreateRequest;
import com.stockflow.stockflow.dto.EmployeeResponse;
import com.stockflow.stockflow.dto.EmployeeUpdateRequest;
import com.stockflow.stockflow.dto.EmployeeRoleUpdateRequest;
import com.stockflow.stockflow.dto.EmployeeStatusUpdateRequest;
import com.stockflow.stockflow.dto.EmployeePasswordResetRequest;

import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.Role;

import com.stockflow.stockflow.exception.EmployeeNotFoundException;
import com.stockflow.stockflow.repository.AppUserRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EmployeeManagementService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeManagementService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder) {

        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Get the currently logged-in Owner
    private AppUser getCurrentOwner() {

        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        AppUser owner = appUserRepository
                .findByUsername(username)
                .orElseThrow(() ->
                        new RuntimeException("Owner not found"));

        if (owner.getRole() != Role.OWNER) {
            throw new RuntimeException(
                    "Only owners can manage employees");
        }

        return owner;
    }

    // Find an employee belonging to the Owner's business
    private AppUser getEmployeeForCurrentBusiness(Integer employeeId) {

        AppUser owner = getCurrentOwner();

        AppUser employee = appUserRepository
                .findById(employeeId)
                .orElseThrow(() ->
                        new EmployeeNotFoundException(employeeId));

        if (!employee.getBusiness().getId()
                .equals(owner.getBusiness().getId())
                || employee.getRole() == Role.OWNER) {

            throw new EmployeeNotFoundException(employeeId);
        }

        return employee;
    }

    // Convert AppUser to EmployeeResponse
    private EmployeeResponse toResponse(AppUser employee) {

        return new EmployeeResponse(
                employee.getId(),
                employee.getFullName(),
                employee.getUsername(),
                employee.getEmail(),
                employee.getRole().name(),
                employee.isEnabled(),
                employee.getCreatedAt()
        );
    }

    // Create a Manager or Employee account
    @Transactional
    public EmployeeResponse createEmployee(EmployeeCreateRequest request) {

        AppUser owner = getCurrentOwner();

        if (request.getRole() == null
                || request.getRole() == Role.OWNER) {

            throw new IllegalArgumentException(
                    "Only MANAGER and EMPLOYEE roles are allowed");
        }

        if (appUserRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException(
                    "Username is already registered");
        }

        if (appUserRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "Email is already registered");
        }

        AppUser employee = new AppUser();

        employee.setFullName(request.getFullName());
        employee.setUsername(request.getUsername());
        employee.setEmail(request.getEmail());

        employee.setPassword(
                passwordEncoder.encode(request.getPassword()));

        employee.setRole(request.getRole());
        employee.setBusiness(owner.getBusiness());
        employee.setEnabled(true);

        AppUser savedEmployee =
                appUserRepository.save(employee);

        return toResponse(savedEmployee);
    }

    // Get all employees belonging to the Owner's business
    public List<EmployeeResponse> getAllEmployees() {

        AppUser owner = getCurrentOwner();

        Integer businessId = owner.getBusiness().getId();

        return appUserRepository.findByBusiness_Id(businessId)
                .stream()
                .filter(user ->
                        !user.getId().equals(owner.getId()))
                .map(this::toResponse)
                .toList();
    }

    // Get one employee by ID
    public EmployeeResponse getEmployeeById(Integer employeeId) {

        AppUser employee =
                getEmployeeForCurrentBusiness(employeeId);

        return toResponse(employee);
    }

    // Update employee name and email
    @Transactional
    public EmployeeResponse updateEmployee(
            Integer employeeId,
            EmployeeUpdateRequest request) {

        AppUser employee =
                getEmployeeForCurrentBusiness(employeeId);

        appUserRepository.findByEmail(request.getEmail())
                .ifPresent(existingUser -> {
                    if (!existingUser.getId().equals(employeeId)) {
                        throw new IllegalArgumentException(
                                "Email is already registered");
                    }
                });

        employee.setFullName(request.getFullName());
        employee.setEmail(request.getEmail());

        AppUser updatedEmployee =
                appUserRepository.save(employee);

        return toResponse(updatedEmployee);
    }

    // Change employee role
    @Transactional
    public EmployeeResponse updateEmployeeRole(
            Integer employeeId,
            EmployeeRoleUpdateRequest request) {

        AppUser employee =
                getEmployeeForCurrentBusiness(employeeId);

        if (request.getRole() == null
                || request.getRole() == Role.OWNER) {

            throw new IllegalArgumentException(
                    "Only MANAGER and EMPLOYEE roles are allowed");
        }

        employee.setRole(request.getRole());

        AppUser updatedEmployee =
                appUserRepository.save(employee);

        return toResponse(updatedEmployee);
    }

    // Activate or deactivate an employee account
    @Transactional
    public EmployeeResponse updateEmployeeStatus(
            Integer employeeId,
            EmployeeStatusUpdateRequest request) {

        AppUser employee =
                getEmployeeForCurrentBusiness(employeeId);

        employee.setEnabled(request.getEnabled());

        AppUser updatedEmployee =
                appUserRepository.save(employee);

        return toResponse(updatedEmployee);
    }

    // Owner resets an employee's password
    @Transactional
    public EmployeeResponse resetEmployeePassword(
            Integer employeeId,
            EmployeePasswordResetRequest request) {

        AppUser employee =
                getEmployeeForCurrentBusiness(employeeId);

        String encodedPassword =
                passwordEncoder.encode(request.getNewPassword());

        employee.setPassword(encodedPassword);

        AppUser updatedEmployee =
                appUserRepository.save(employee);

        return toResponse(updatedEmployee);
    }
}
