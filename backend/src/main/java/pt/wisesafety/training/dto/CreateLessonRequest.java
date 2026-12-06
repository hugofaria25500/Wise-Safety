package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateLessonRequest(
    @NotBlank(message = "lesson.title.required") @Size(max = 160, message = "lesson.title.tooLong")
        String title,
    @NotNull(message = "lesson.description.required")
        @Size(max = 2000, message = "lesson.description.tooLong")
        String description) {}
