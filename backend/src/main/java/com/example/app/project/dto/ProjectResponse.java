package com.example.app.project.dto;

import com.example.app.project.ProjectStatus;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

public record ProjectResponse(
    UUID id,
    String name,
    @Nullable String description,
    ProjectStatus status,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
