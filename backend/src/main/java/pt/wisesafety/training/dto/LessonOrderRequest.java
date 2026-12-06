package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/**
 * @param lessonIds every lesson of the module, in the new order
 */
public record LessonOrderRequest(
    @NotNull(message = "module.lessonIds.required") List<@NotNull UUID> lessonIds) {}
