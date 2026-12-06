package pt.wisesafety.account.dto;

import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.user.Role;
import pt.wisesafety.user.UserStatus;

/** An account as the admin list shows it. Never includes the password hash. */
public record AdminUserResponse(
    UUID id,
    String email,
    String displayName,
    Role role,
    UserStatus status,
    String language,
    @Nullable UUID organizationId,
    @Nullable String organizationName,
    @Nullable Instant lastLoginAt,
    /** While INVITED: when the current link stops working. */
    @Nullable Instant inviteExpiresAt,
    Instant createdAt) {}
