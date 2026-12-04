package com.example.app.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank(message = "auth.email.required")
        @Email(message = "auth.email.invalid")
        @Size(max = 254, message = "auth.email.tooLong")
        String email,
    @NotBlank(message = "auth.password.required")
        @Size(min = 8, max = 128, message = "auth.password.length")
        String password,
    @NotBlank(message = "auth.displayName.required")
        @Size(max = 100, message = "auth.displayName.tooLong")
        String displayName) {}
