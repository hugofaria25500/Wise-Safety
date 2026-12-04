package com.example.app.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
    @NotBlank(message = "auth.email.required") @Size(max = 254) String email,
    @NotBlank(message = "auth.password.required") @Size(max = 128) String password) {}
