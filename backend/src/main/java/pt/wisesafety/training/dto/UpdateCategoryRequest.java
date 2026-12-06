package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import pt.wisesafety.training.CategoryIcon;
import pt.wisesafety.training.CategoryStatus;

/**
 * Full update (PUT).
 *
 * @param moduleIds the category's modules, in the order trainees see them
 * @param version the version the client last saw; a mismatch returns 409 (optimistic locking)
 */
public record UpdateCategoryRequest(
    @NotBlank(message = "category.title.required")
        @Size(max = 160, message = "category.title.tooLong")
        String title,
    @NotNull(message = "category.description.required")
        @Size(max = 2000, message = "category.description.tooLong")
        String description,
    @NotNull(message = "category.icon.required") CategoryIcon icon,
    @NotNull(message = "category.status.required") CategoryStatus status,
    @NotNull(message = "category.moduleIds.required") List<@NotNull UUID> moduleIds,
    @NotNull(message = "category.version.required") Long version) {}
