
package com.stockflow.stockflow.controller;

import com.stockflow.stockflow.dto.AccountSettingsResponse;
import com.stockflow.stockflow.dto.AccountUpdateRequest;
import com.stockflow.stockflow.dto.ChangePasswordRequest;
import com.stockflow.stockflow.service.AccountSettingsService;
import com.stockflow.stockflow.service.ChangePasswordService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class AccountSettingsController {

    private final AccountSettingsService accountSettingsService;
    private final ChangePasswordService changePasswordService;

    public AccountSettingsController(
            AccountSettingsService accountSettingsService,
            ChangePasswordService changePasswordService) {
        this.accountSettingsService = accountSettingsService;
        this.changePasswordService = changePasswordService;
    }

    @GetMapping("/account")
    public ResponseEntity<AccountSettingsResponse> getAccount(
            Authentication authentication) {

        return ResponseEntity.ok(
                accountSettingsService.getAccount(authentication.getName())
        );
    }

    @PutMapping("/account")
    public ResponseEntity<AccountSettingsResponse> updateAccount(
            Authentication authentication,
            @Valid @RequestBody AccountUpdateRequest request) {

        return ResponseEntity.ok(
                accountSettingsService.updateAccount(
                        authentication.getName(), request)
        );
    }

    @PutMapping("/password")
    public ResponseEntity<String> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {

        changePasswordService.changePassword(
                authentication.getName(), request);

        return ResponseEntity.ok("Password changed successfully");
    }
}
