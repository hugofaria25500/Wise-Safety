package pt.wisesafety.organization.dto;

import java.time.Instant;
import java.util.UUID;
import pt.wisesafety.organization.OrganizationType;

public record OrganizationResponse(
    UUID id,
    String name,
    OrganizationType type,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
