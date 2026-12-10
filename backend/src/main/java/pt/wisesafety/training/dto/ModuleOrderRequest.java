package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/**
 * @param moduleIds every module of the course, in the new order
 * @param version the course version the client last saw; a mismatch returns 409
 */
public record ModuleOrderRequest(
    @NotNull(message = "course.moduleIds.required") List<@NotNull UUID> moduleIds,
    @NotNull(message = "course.version.required") Long version) {}
