package pt.wisesafety.training.dto;

import java.time.Instant;
import java.util.UUID;
import pt.wisesafety.training.CourseIcon;
import pt.wisesafety.training.CourseStatus;

/**
 * A course in the admin list, with the size of what is in it.
 *
 * @param lessonsWithoutVideo lessons trainees can't see yet, because they have no video
 */
public record CourseSummary(
    UUID id,
    String title,
    String description,
    CourseIcon icon,
    CourseStatus status,
    int moduleCount,
    int lessonCount,
    int lessonsWithoutVideo,
    Instant createdAt,
    Instant updatedAt) {}
