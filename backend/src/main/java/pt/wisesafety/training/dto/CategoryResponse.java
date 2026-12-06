package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import pt.wisesafety.training.CategoryIcon;
import pt.wisesafety.training.CategoryStatus;

public record CategoryResponse(
    UUID id,
    String title,
    String description,
    CategoryIcon icon,
    CategoryStatus status,
    List<UUID> moduleIds,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
