
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.ChangePasswordRequest;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.repository.AppUserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChangePasswordService {

    private final AppUserRepository appUserRepository;
    private final PasswordEncoder passwordEncoder;

    public ChangePasswordService(
            AppUserRepository appUserRepository,
            PasswordEncoder passwordEncoder) {
        this.appUserRepository = appUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public void changePassword(
            String username,
            ChangePasswordRequest request) {

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found"));

        if (!passwordEncoder.matches(
                request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException(
                    "Current password is incorrect");
        }

        if (!request.getNewPassword().equals(
                request.getConfirmNewPassword())) {
            throw new IllegalArgumentException(
                    "New passwords do not match");
        }

        if (passwordEncoder.matches(
                request.getNewPassword(), user.getPassword())) {
            throw new IllegalArgumentException(
                    "New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        appUserRepository.save(user);
    }
}
