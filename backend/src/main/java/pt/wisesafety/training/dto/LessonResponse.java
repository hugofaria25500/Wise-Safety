package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * @param durationSeconds {@code null} until a video is attached
 * @param videoSizeBytes size of the attached video; {@code null} when the lesson has none
 */
public record LessonResponse(
    UUID id,
    UUID moduleId,
    int position,
    String title,
    String description,
    @Nullable Integer durationSeconds,
    @Nullable Long videoSizeBytes,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
