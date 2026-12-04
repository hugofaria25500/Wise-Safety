package pt.wisesafety.user.dto;

import java.time.Instant;
import java.util.UUID;
import pt.wisesafety.user.Role;

/** Public view of a user. Never includes the password hash. */
public record UserResponse(
    UUID id, String email, String displayName, Role role, Instant createdAt) {}
