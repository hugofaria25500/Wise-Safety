package pt.wisesafety.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pt.wisesafety.organization.OrganizationType;

/** Sizes match the database column (organizations.name varchar(160)). */
public record CreateOrganizationRequest(
    @NotBlank(message = "organization.name.required")
        @Size(max = 160, message = "organization.name.tooLong")
        String name,
    @NotNull(message = "organization.type.required") OrganizationType type) {}
