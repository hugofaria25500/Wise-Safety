package pt.wisesafety.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pt.wisesafety.organization.OrganizationType;

/**
 * Full update (PUT).
 *
 * @param version the version the client last saw; a mismatch returns 409 (optimistic locking)
 */
public record UpdateOrganizationRequest(
    @NotBlank(message = "organization.name.required")
        @Size(max = 160, message = "organization.name.tooLong")
        String name,
    @NotNull(message = "organization.type.required") OrganizationType type,
    @NotNull(message = "organization.version.required") Long version) {}
