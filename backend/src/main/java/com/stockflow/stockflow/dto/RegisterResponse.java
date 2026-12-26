
package com.stockflow.stockflow.dto;

public class RegisterResponse {

    private String message;
    private Integer userId;
    private Integer businessId;
    private String fullName;
    private String username;
    private String email;
    private String businessName;
    private String role;

    public RegisterResponse(
            String message,
            Integer userId,
            Integer businessId,
            String fullName,
            String username,
            String email,
            String businessName,
            String role) {

        this.message = message;
        this.userId = userId;
        this.businessId = businessId;
        this.fullName = fullName;
        this.username = username;
        this.email = email;
        this.businessName = businessName;
        this.role = role;
    }

    public String getMessage() { return message; }
    public Integer getUserId() { return userId; }
    public Integer getBusinessId() { return businessId; }
    public String getFullName() { return fullName; }
    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getBusinessName() { return businessName; }
    public String getRole() { return role; }
}
