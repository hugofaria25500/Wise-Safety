package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pt.wisesafety.training.CourseIcon;
import pt.wisesafety.training.CourseStatus;

/**
 * Full update (PUT) of the course itself; its modules change through their own endpoints.
 *
 * @param version the version the client last saw; a mismatch returns 409 (optimistic locking)
 */
public record UpdateCourseRequest(
    @NotBlank(message = "course.title.required") @Size(max = 160, message = "course.title.tooLong")
        String title,
    @NotNull(message = "course.description.required")
        @Size(max = 2000, message = "course.description.tooLong")
        String description,
    @NotNull(message = "course.icon.required") CourseIcon icon,
    @NotNull(message = "course.status.required") CourseStatus status,
    @NotNull(message = "course.version.required") Long version) {}
