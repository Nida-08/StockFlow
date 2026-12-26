
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.BusinessProfileUpdateRequest;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.repository.AppUserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BusinessProfileService {

    private final AppUserRepository appUserRepository;

    public BusinessProfileService(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    @Transactional
    public String updateBusinessName(
            String username,
            BusinessProfileUpdateRequest request) {

        AppUser user = appUserRepository.findByUsername(username)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found"));

        if (user.getRole() == null ||
                !"OWNER".equals(user.getRole().name())) {
            throw new IllegalArgumentException(
                    "Only the business owner can update business details");
        }

        if (user.getBusiness() == null) {
            throw new IllegalArgumentException(
                    "Business profile not found");
        }

        String businessName = request.getBusinessName().trim();

        user.getBusiness().setName(businessName);

        return businessName;
    }
}
