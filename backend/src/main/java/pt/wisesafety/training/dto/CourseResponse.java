package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import pt.wisesafety.training.CourseIcon;
import pt.wisesafety.training.CourseStatus;

/**
 * A course with everything in it, as the admin builds it.
 *
 * @param modules in the order trainees see them, each with its lessons in order
 */
public record CourseResponse(
    UUID id,
    String title,
    String description,
    CourseIcon icon,
    CourseStatus status,
    List<ModuleResponse> modules,
    Instant createdAt,
    Instant updatedAt,
    long version) {}
