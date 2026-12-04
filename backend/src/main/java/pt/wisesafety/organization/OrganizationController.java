package pt.wisesafety.organization;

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
import pt.wisesafety.organization.dto.CreateOrganizationRequest;
import pt.wisesafety.organization.dto.OrganizationResponse;
import pt.wisesafety.organization.dto.UpdateOrganizationRequest;
import pt.wisesafety.shared.web.PageResponse;

/** HTTP layer only: maps requests to service calls. Admin-only (see SecurityConfig). */
@Tag(name = "Organizations (admin)")
@RestController
@RequestMapping("/api/v1/admin/organizations")
class OrganizationController {

  private final OrganizationService service;

  OrganizationController(OrganizationService service) {
    this.service = service;
  }

  @Operation(operationId = "listOrganizations", summary = "List organizations")
  @ApiResponse(responseCode = "200", description = "A page of organizations")
  @ApiResponse(responseCode = "403", description = "Not an admin")
  @GetMapping
  PageResponse<OrganizationResponse> list(
      @Parameter(description = "Filter by type") @RequestParam(required = false)
          @Nullable OrganizationType type,
      @Parameter(description = "Search text in the name") @RequestParam(required = false)
          @Nullable String q,
      @ParameterObject @PageableDefault(size = 20, sort = "name", direction = Sort.Direction.ASC)
          Pageable pageable) {
    return service.list(type, q, pageable);
  }

  @Operation(operationId = "getOrganization", summary = "Get one organization")
  @ApiResponse(responseCode = "200", description = "The organization")
  @ApiResponse(responseCode = "404", description = "Not found")
  @GetMapping("/{id}")
  OrganizationResponse get(@PathVariable UUID id) {
    return service.get(id);
  }

  @Operation(operationId = "createOrganization", summary = "Create an organization")
  @ApiResponse(responseCode = "201", description = "Created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "409", description = "Name already used")
  @PostMapping
  ResponseEntity<OrganizationResponse> create(
      @Valid @RequestBody CreateOrganizationRequest request) {
    OrganizationResponse created = service.create(request);
    return ResponseEntity.created(URI.create("/api/v1/admin/organizations/" + created.id()))
        .body(created);
  }

  @Operation(operationId = "updateOrganization", summary = "Update an organization")
  @ApiResponse(responseCode = "200", description = "Updated")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "409", description = "Name already used or stale version")
  @PutMapping("/{id}")
  OrganizationResponse update(
      @PathVariable UUID id, @Valid @RequestBody UpdateOrganizationRequest request) {
    return service.update(id, request);
  }

  @Operation(operationId = "deleteOrganization", summary = "Delete an organization without users")
  @ApiResponse(responseCode = "204", description = "Deleted")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "422", description = "The organization still has users")
  @DeleteMapping("/{id}")
  ResponseEntity<Void> delete(@PathVariable UUID id) {
    service.delete(id);
    return ResponseEntity.noContent().build();
  }
}
