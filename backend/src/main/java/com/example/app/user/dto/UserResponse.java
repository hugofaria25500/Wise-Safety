package com.example.app.user.dto;

import com.example.app.user.Role;
import java.time.Instant;
import java.util.UUID;

/** Public view of a user. Never includes the password hash. */
public record UserResponse(
    UUID id, String email, String displayName, Role role, Instant createdAt) {}
