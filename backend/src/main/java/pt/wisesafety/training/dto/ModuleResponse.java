package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * @param position the module's place in its course, from 0
 * @param lessons in the order trainees see them
 */
public record ModuleResponse(
    UUID id,
    UUID courseId,
    int position,
    String title,
    String description,
    List<LessonResponse> lessons,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
