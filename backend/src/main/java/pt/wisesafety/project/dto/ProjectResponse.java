package pt.wisesafety.project.dto;

import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.project.ProjectStatus;

public record ProjectResponse(
    UUID id,
    String name,
    @Nullable String description,
    ProjectStatus status,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
