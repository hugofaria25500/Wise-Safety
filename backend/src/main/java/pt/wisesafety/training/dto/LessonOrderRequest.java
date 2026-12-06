package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/**
 * @param lessonIds every lesson of the module, in the new order
 * @param version the module version the client last saw; a mismatch returns 409
 */
public record LessonOrderRequest(
    @NotNull(message = "module.lessonIds.required") List<@NotNull UUID> lessonIds,
    @NotNull(message = "module.version.required") Long version) {}
