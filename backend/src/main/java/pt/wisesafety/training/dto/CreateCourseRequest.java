package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pt.wisesafety.training.CourseIcon;
import pt.wisesafety.training.CourseStatus;

/** A new course; its modules are added afterwards. */
public record CreateCourseRequest(
    @NotBlank(message = "course.title.required") @Size(max = 160, message = "course.title.tooLong")
        String title,
    @NotNull(message = "course.description.required")
        @Size(max = 2000, message = "course.description.tooLong")
        String description,
    @NotNull(message = "course.icon.required") CourseIcon icon,
    @NotNull(message = "course.status.required") CourseStatus status) {}
