package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * @param durationSeconds {@code null} until a video is attached
 */
public record LessonResponse(
    UUID id,
    UUID moduleId,
    int position,
    String title,
    String description,
    @Nullable Integer durationSeconds,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
