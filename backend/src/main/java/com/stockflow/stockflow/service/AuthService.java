
package com.stockflow.stockflow.service;

import com.stockflow.stockflow.dto.LoginRequest;
import com.stockflow.stockflow.dto.LoginResponse;
import com.stockflow.stockflow.dto.RegisterRequest;
import com.stockflow.stockflow.dto.RegisterResponse;
import com.stockflow.stockflow.entity.AppUser;
import com.stockflow.stockflow.entity.Business;
import com.stockflow.stockflow.entity.Role;
import com.stockflow.stockflow.repository.AppUserRepository;
import com.stockflow.stockflow.repository.BusinessRepository;
import com.stockflow.stockflow.security.JwtService;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final BusinessRepository businessRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
            AppUserRepository appUserRepository,
            BusinessRepository businessRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {

        this.appUserRepository = appUserRepository;
        this.businessRepository = businessRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterResponse registerOwner(RegisterRequest request) {

        if (appUserRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (appUserRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        Business business = new Business();
        business.setName(request.getBusinessName());
        business = businessRepository.save(business);

        AppUser owner = new AppUser();
        owner.setFullName(request.getFullName());
        owner.setUsername(request.getUsername());
        owner.setEmail(request.getEmail());
        owner.setPassword(passwordEncoder.encode(request.getPassword()));
        owner.setRole(Role.OWNER);
        owner.setBusiness(business);
        owner.setEnabled(true);

        owner = appUserRepository.save(owner);

        return new RegisterResponse(
                "Business owner registered successfully",
                owner.getId(),
                business.getId(),
                owner.getFullName(),
                owner.getUsername(),
                owner.getEmail(),
                business.getName(),
                owner.getRole().name()
        );
    }

    public LoginResponse login(LoginRequest request) {

        AppUser user = appUserRepository.findByUsername(
                request.getUsernameOrEmail()
        ).orElseGet(() ->
                appUserRepository.findByEmail(request.getUsernameOrEmail())
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid username/email or password"
                                )
                        )
        );

        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                user.getUsername(),
                                request.getPassword()
                        )
                );

        String token = jwtService.generateToken(user.getUsername());

        return new LoginResponse(
                "Login successful",
                token,
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getEmail(),
                user.getBusiness().getName(),
                user.getRole().name()
        );
    }
}
