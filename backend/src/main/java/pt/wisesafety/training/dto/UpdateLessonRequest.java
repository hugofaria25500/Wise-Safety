package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Full update (PUT).
 *
 * @param version the version the client last saw; a mismatch returns 409 (optimistic locking)
 */
public record UpdateLessonRequest(
    @NotBlank(message = "lesson.title.required") @Size(max = 160, message = "lesson.title.tooLong")
        String title,
    @NotNull(message = "lesson.description.required")
        @Size(max = 2000, message = "lesson.description.tooLong")
        String description,
    @NotNull(message = "lesson.version.required") Long version) {}
