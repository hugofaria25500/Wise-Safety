package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * @param lessons in the order trainees see them
 * @param categoryIds the categories that include this module
 */
public record ModuleResponse(
    UUID id,
    String title,
    String description,
    List<LessonResponse> lessons,
    List<UUID> categoryIds,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
