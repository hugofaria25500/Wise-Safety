package pt.wisesafety.account;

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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pt.wisesafety.account.dto.AdminUserResponse;
import pt.wisesafety.account.dto.InviteUserRequest;
import pt.wisesafety.shared.security.CurrentUserId;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.user.UserStatus;

/** HTTP layer only: maps requests to service calls. Admin-only (see SecurityConfig). */
@Tag(name = "Users (admin)")
@RestController
@RequestMapping("/api/v1/admin/users")
class AdminUserController {

  private final AdminUserService service;

  AdminUserController(AdminUserService service) {
    this.service = service;
  }

  @Operation(operationId = "listUsers", summary = "List accounts")
  @ApiResponse(responseCode = "200", description = "A page of accounts")
  @ApiResponse(responseCode = "403", description = "Not an admin")
  @GetMapping
  PageResponse<AdminUserResponse> list(
      @Parameter(description = "Filter by status") @RequestParam(required = false)
          @Nullable UserStatus status,
      @Parameter(description = "Filter by organization") @RequestParam(required = false)
          @Nullable UUID organizationId,
      @Parameter(description = "Search text in the name or email") @RequestParam(required = false)
          @Nullable String q,
      @ParameterObject
          @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
          Pageable pageable) {
    return service.list(status, organizationId, q, pageable);
  }

  @Operation(
      operationId = "inviteUser",
      summary = "Invite someone by email (valid for 72 hours; active once accepted)")
  @ApiResponse(responseCode = "201", description = "Invitation created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Organization not found")
  @ApiResponse(responseCode = "409", description = "Email already used")
  @PostMapping("/invitations")
  ResponseEntity<AdminUserResponse> invite(@Valid @RequestBody InviteUserRequest request) {
    AdminUserResponse created = service.invite(request);
    return ResponseEntity.created(URI.create("/api/v1/admin/users/" + created.id())).body(created);
  }

  @Operation(operationId = "resendInvitation", summary = "Send a new invitation link")
  @ApiResponse(responseCode = "200", description = "New link sent; the old one stops working")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "422", description = "The account is not waiting for an invitation")
  @PostMapping("/{id}/resend-invitation")
  AdminUserResponse resend(@PathVariable UUID id) {
    return service.resendInvitation(id);
  }

  @Operation(operationId = "deactivateUser", summary = "Switch an account off")
  @ApiResponse(responseCode = "200", description = "Deactivated")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "422", description = "Admins can't deactivate themselves")
  @PostMapping("/{id}/deactivate")
  AdminUserResponse deactivate(@PathVariable UUID id, @CurrentUserId UUID adminId) {
    return service.deactivate(id, adminId);
  }

  @Operation(operationId = "reactivateUser", summary = "Switch an account back on")
  @ApiResponse(responseCode = "200", description = "Reactivated")
  @ApiResponse(responseCode = "404", description = "Not found")
  @PostMapping("/{id}/reactivate")
  AdminUserResponse reactivate(@PathVariable UUID id) {
    return service.reactivate(id);
  }
}
