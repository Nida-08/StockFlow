
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.AccountSettingsResponse;
import com.stockflow.stockflow.dto.AccountUpdateRequest;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.repository.AppUserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountSettingsService {

    private final AppUserRepository appUserRepository;

    public AccountSettingsService(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    public AccountSettingsResponse getAccount(String username) {

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found"));

        return convertToResponse(user);
    }

    @Transactional
    public AccountSettingsResponse updateAccount(
            String username,
            AccountUpdateRequest request) {

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found"));

        String email = request.getEmail().trim().toLowerCase();

        if (appUserRepository.existsByEmailAndIdNot(email, user.getId())) {
            throw new IllegalArgumentException(
                    "This email is already registered"
            );
        }

        user.setFullName(request.getFullName().trim());
        user.setEmail(email);

        AppUser updatedUser = appUserRepository.save(user);

        return convertToResponse(updatedUser);
    }

    private AccountSettingsResponse convertToResponse(AppUser user) {

        return new AccountSettingsResponse(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                user.getBusiness().getName()
        );
    }
}
