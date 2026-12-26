
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.LoginRequest;
import com.stockflow.stockflow.dto.LoginResponse;
import com.stockflow.stockflow.dto.RegisterRequest;
import com.stockflow.stockflow.dto.RegisterResponse;
import com.stockflow.stockflow.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> registerOwner(
            @Valid @RequestBody RegisterRequest request) {

        RegisterResponse response = authService.registerOwner(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }
}

