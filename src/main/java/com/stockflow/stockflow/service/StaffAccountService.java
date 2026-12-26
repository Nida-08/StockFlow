
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.EmployeeCreateRequest;
import com.stockflow.stockflow.dto.RegisterResponse;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.Role;
import com.stockflow.stockflow.repository.AppUserRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StaffAccountService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffAccountService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder) {

        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RegisterResponse createUser(EmployeeCreateRequest request) {

        // Get the currently logged-in user
        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        AppUser owner = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        // Only owners can create accounts
        if (owner.getRole() != Role.OWNER) {
            throw new IllegalArgumentException(
                    "Only business owners can create user accounts");
        }

        // Prevent creating another owner
        if (request.getRole() != Role.MANAGER
                && request.getRole() != Role.EMPLOYEE) {
            throw new IllegalArgumentException(
                    "Only MANAGER or EMPLOYEE roles can be created");
        }

        // Check duplicate username
        if (appUserRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException(
                    "Username already exists");
        }

        // Check duplicate email
        if (appUserRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException(
                    "Email already exists");
        }

        // Create the new staff account
        AppUser newUser = new AppUser();

        newUser.setFullName(request.getFullName());
        newUser.setUsername(request.getUsername());
        newUser.setEmail(request.getEmail());

        // Encrypt password
        newUser.setPassword(
                passwordEncoder.encode(request.getPassword()));

        newUser.setRole(request.getRole());

        // Assign the owner's business automatically
        newUser.setBusiness(owner.getBusiness());

        newUser.setEnabled(true);

        newUser = appUserRepository.save(newUser);

        return new RegisterResponse(
                "User account created successfully",
                newUser.getId(),
                owner.getBusiness().getId(),
                newUser.getFullName(),
                newUser.getUsername(),
                newUser.getEmail(),
                owner.getBusiness().getName(),
                newUser.getRole().name()
        );
    }
}
