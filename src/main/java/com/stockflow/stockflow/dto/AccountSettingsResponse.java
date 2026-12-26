
package com.stockflow.stockflow.dto;

public class AccountSettingsResponse {

    private Integer id;
    private String fullName;
    private String username;
    private String email;
    private String role;
    private String businessName;

    public AccountSettingsResponse(
            Integer id,
            String fullName,
            String username,
            String email,
            String role,
            String businessName) {

        this.id = id;
        this.fullName = fullName;
        this.username = username;
        this.email = email;
        this.role = role;
        this.businessName = businessName;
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

    public String getBusinessName() {
        return businessName;
    }
}
