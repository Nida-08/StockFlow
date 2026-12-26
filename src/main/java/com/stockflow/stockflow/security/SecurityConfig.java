
package com.stockflow.stockflow.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            CustomUserDetailsService userDetailsService,
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.userDetailsService = userDetailsService;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }

    // Allow communication from React frontend
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of(
                        "http://localhost:5173",
                        "http://localhost:4173"
                )
        );

        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
        );

        configuration.setAllowedHeaders(
                List.of("Authorization", "Content-Type")
        );

        configuration.setAllowCredentials(false);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
            .cors(cors ->
                cors.configurationSource(corsConfigurationSource())
            )

            .csrf(csrf -> csrf.disable())

            .authenticationProvider(authenticationProvider())

            .authorizeHttpRequests(auth -> auth

                // Public authentication endpoints
                .requestMatchers("/api/auth/**").permitAll()

                // Only OWNER can manage employee accounts
                .requestMatchers("/api/employees/**")
                    .hasRole("OWNER")

                // Product viewing: all roles
                .requestMatchers(HttpMethod.GET, "/api/products/**")
                    .hasAnyRole("OWNER", "MANAGER", "EMPLOYEE")

                // Product management: OWNER and MANAGER
                .requestMatchers(HttpMethod.POST, "/api/products/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.PUT, "/api/products/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.DELETE, "/api/products/**")
                    .hasAnyRole("OWNER", "MANAGER")

                // Category viewing: all roles
                .requestMatchers(HttpMethod.GET, "/api/categories/**")
                    .hasAnyRole("OWNER", "MANAGER", "EMPLOYEE")

                // Category management: OWNER and MANAGER
                .requestMatchers(HttpMethod.POST, "/api/categories/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.PUT, "/api/categories/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.DELETE, "/api/categories/**")
                    .hasAnyRole("OWNER", "MANAGER")

                // Stock movement history: all roles
                .requestMatchers(HttpMethod.GET, "/api/stock-movements/**")
                    .hasAnyRole("OWNER", "MANAGER", "EMPLOYEE")

                // Stock changes: OWNER and MANAGER
                .requestMatchers(HttpMethod.POST, "/api/stock-movements/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.PUT, "/api/stock-movements/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.DELETE, "/api/stock-movements/**")
                    .hasAnyRole("OWNER", "MANAGER")

                // Storage location viewing: all roles
                .requestMatchers(HttpMethod.GET, "/api/storage-locations/**")
                    .hasAnyRole("OWNER", "MANAGER", "EMPLOYEE")

                // Storage location management: OWNER and MANAGER
                .requestMatchers(HttpMethod.POST, "/api/storage-locations/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.PUT, "/api/storage-locations/**")
                    .hasAnyRole("OWNER", "MANAGER")

                .requestMatchers(HttpMethod.DELETE, "/api/storage-locations/**")
                    .hasAnyRole("OWNER", "MANAGER")

                // Product storage viewing: all roles
                .requestMatchers(HttpMethod.GET, "/api/product-storage/**")
                    .hasAnyRole("OWNER", "MANAGER", "EMPLOYEE")

                // Product storage assignment: OWNER and MANAGER
                .requestMatchers(HttpMethod.POST, "/api/product-storage/**")
                    .hasAnyRole("OWNER", "MANAGER")

                // All other endpoints require authentication
                .anyRequest().authenticated()
            )

            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}
