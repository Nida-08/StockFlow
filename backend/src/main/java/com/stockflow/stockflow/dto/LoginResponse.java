
package com.stockflow.stockflow.dto;

public class LoginResponse {

    private String message;
    private String token;
    private String tokenType;
    private Integer userId;
    private String fullName;
    private String username;
    private String email;
    private String businessName;
    private String role;

    public LoginResponse(
            String message,
            String token,
            Integer userId,
            String fullName,
            String username,
            String email,
            String businessName,
            String role) {

        this.message = message;
        this.token = token;
        this.tokenType = "Bearer";
        this.userId = userId;
        this.fullName = fullName;
        this.username = username;
        this.email = email;
        this.businessName = businessName;
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public Integer getUserId() {
        return userId;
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

    public String getBusinessName() {
        return businessName;
    }

    public String getRole() {
        return role;
    }
}
