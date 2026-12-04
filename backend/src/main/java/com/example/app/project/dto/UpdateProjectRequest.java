package com.example.app.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

/**
 * Full update (PUT).
 *
 * @param version the version the client last saw; a mismatch returns 409 (optimistic locking)
 */
public record UpdateProjectRequest(
    @NotBlank(message = "project.name.required") @Size(max = 120, message = "project.name.tooLong")
        String name,
    @Size(max = 2000, message = "project.description.tooLong") @Nullable String description,
    @NotNull(message = "project.version.required") Long version) {}
