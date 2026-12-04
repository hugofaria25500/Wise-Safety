package com.example.app.project;

import com.example.app.project.dto.CreateProjectRequest;
import com.example.app.project.dto.ProjectResponse;
import com.example.app.project.dto.UpdateProjectRequest;
import com.example.app.shared.security.CurrentUserId;
import com.example.app.shared.web.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** HTTP layer only: maps requests to service calls. No business logic here. */
@Tag(name = "Projects")
@RestController
@RequestMapping("/api/v1/projects")
class ProjectController {

  private final ProjectService service;

  ProjectController(ProjectService service) {
    this.service = service;
  }

  @Operation(operationId = "listProjects", summary = "List the current user's projects")
  @ApiResponse(responseCode = "200", description = "A page of projects")
  @GetMapping
  PageResponse<ProjectResponse> list(
      @CurrentUserId UUID userId,
      @Parameter(description = "Filter by status") @RequestParam(required = false)
          @Nullable ProjectStatus status,
      @Parameter(description = "Search text in the name") @RequestParam(required = false)
          @Nullable String q,
      @ParameterObject
          @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
          Pageable pageable) {
    return service.list(userId, status, q, pageable);
  }

  @Operation(operationId = "getProject", summary = "Get one project")
  @ApiResponse(responseCode = "200", description = "The project")
  @ApiResponse(responseCode = "404", description = "Not found or not yours")
  @GetMapping("/{id}")
  ProjectResponse get(@CurrentUserId UUID userId, @PathVariable UUID id) {
    return service.get(id, userId);
  }

  @Operation(operationId = "createProject", summary = "Create a project")
  @ApiResponse(responseCode = "201", description = "Created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "409", description = "Name already used")
  @PostMapping
  ResponseEntity<ProjectResponse> create(
      @CurrentUserId UUID userId, @Valid @RequestBody CreateProjectRequest request) {
    ProjectResponse created = service.create(userId, request);
    return ResponseEntity.created(URI.create("/api/v1/projects/" + created.id())).body(created);
  }

  @Operation(operationId = "updateProject", summary = "Update a project")
  @ApiResponse(responseCode = "200", description = "Updated")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Not found or not yours")
  @ApiResponse(responseCode = "409", description = "Name already used or stale version")
  @ApiResponse(responseCode = "422", description = "Project is archived")
  @PutMapping("/{id}")
  ProjectResponse update(
      @CurrentUserId UUID userId,
      @PathVariable UUID id,
      @Valid @RequestBody UpdateProjectRequest request) {
    return service.update(id, userId, request);
  }

  @Operation(operationId = "archiveProject", summary = "Archive a project (makes it read-only)")
  @ApiResponse(responseCode = "200", description = "Archived")
  @ApiResponse(responseCode = "404", description = "Not found or not yours")
  @PostMapping("/{id}/archive")
  ProjectResponse archive(@CurrentUserId UUID userId, @PathVariable UUID id) {
    return service.archive(id, userId);
  }

  @Operation(operationId = "deleteProject", summary = "Delete a project")
  @ApiResponse(responseCode = "204", description = "Deleted")
  @ApiResponse(responseCode = "404", description = "Not found or not yours")
  @DeleteMapping("/{id}")
  ResponseEntity<Void> delete(@CurrentUserId UUID userId, @PathVariable UUID id) {
    service.delete(id, userId);
    return ResponseEntity.noContent().build();
  }
}
