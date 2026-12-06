package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Full update (PUT).
 *
 * @param version the version the client last saw; a mismatch returns 409 (optimistic locking)
 */
public record UpdateModuleRequest(
    @NotBlank(message = "module.title.required") @Size(max = 160, message = "module.title.tooLong")
        String title,
    @NotNull(message = "module.description.required")
        @Size(max = 2000, message = "module.description.tooLong")
        String description,
    @NotNull(message = "module.version.required") Long version) {}
