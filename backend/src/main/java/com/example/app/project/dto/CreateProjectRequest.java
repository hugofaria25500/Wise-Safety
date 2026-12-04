package com.example.app.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.jspecify.annotations.Nullable;

/** Sizes match the database columns (projects.name varchar(120), description varchar(2000)). */
public record CreateProjectRequest(
    @NotBlank(message = "project.name.required") @Size(max = 120, message = "project.name.tooLong")
        String name,
    @Size(max = 2000, message = "project.description.tooLong") @Nullable String description) {}
