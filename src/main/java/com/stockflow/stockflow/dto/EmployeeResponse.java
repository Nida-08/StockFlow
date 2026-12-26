package com.stockflow.stockflow.dto;

import java.time.LocalDateTime;

public class EmployeeResponse {

    private Integer id;
    private String fullName;
    private String username;
    private String email;
    private String role;
    private boolean enabled;
    private LocalDateTime createdAt;

    public EmployeeResponse(
            Integer id,
            String fullName,
            String username,
            String email,
            String role,
            boolean enabled,
            LocalDateTime createdAt) {

        this.id = id;
        this.fullName = fullName;
        this.username = username;
        this.email = email;
        this.role = role;
        this.enabled = enabled;
        this.createdAt = createdAt;
    }

    public Integer getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getUsername() {
        return username;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}