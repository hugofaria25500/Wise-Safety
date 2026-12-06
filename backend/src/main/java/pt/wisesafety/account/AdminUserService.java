package pt.wisesafety.account;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.account.dto.AdminUserResponse;
import pt.wisesafety.account.dto.InviteUserRequest;
import pt.wisesafety.auth.RefreshTokenService;
import pt.wisesafety.organization.OrganizationService;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.user.User;
import pt.wisesafety.user.UserService;
import pt.wisesafety.user.UserStatus;

/** What the admin does with accounts: list, invite, resend, deactivate and reactivate. */
@Service
@Transactional(readOnly = true)
public class AdminUserService {

  private final UserService userService;
  private final InvitationService invitationService;
  private final OrganizationService organizationService;
  private final RefreshTokenService refreshTokenService;

  AdminUserService(
      UserService userService,
      InvitationService invitationService,
      OrganizationService organizationService,
      RefreshTokenService refreshTokenService) {
    this.refreshTokenService = refreshTokenService;
    this.userService = userService;
    this.invitationService = invitationService;
    this.organizationService = organizationService;
  }

  public PageResponse<AdminUserResponse> list(
      @Nullable UserStatus status,
      @Nullable UUID organizationId,
      @Nullable String search,
      Pageable pageable) {
    Page<User> page = userService.list(status, organizationId, search, pageable);
    Context context = contextFor(page.getContent());
    return PageResponse.from(page, user -> toResponse(user, context));
  }

  @Transactional
  public AdminUserResponse invite(InviteUserRequest request) {
    return respond(invitationService.invite(request));
  }

  @Transactional
  public AdminUserResponse resendInvitation(UUID userId) {
    return respond(invitationService.resend(userId));
  }

  @Transactional
  public AdminUserResponse deactivate(UUID userId, UUID actingAdminId) {
    User user = userService.disable(userId, actingAdminId);
    refreshTokenService.revokeAllForUser(userId);
    return respond(user);
  }

  @Transactional
  public AdminUserResponse reactivate(UUID userId) {
    return respond(userService.reactivate(userId));
  }

  private AdminUserResponse respond(User user) {
    return toResponse(user, contextFor(List.of(user)));
  }

  private Context contextFor(List<User> users) {
    Set<UUID> organizationIds =
        users.stream()
            .map(User::getOrganizationId)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());
    Set<UUID> invitedIds =
        users.stream()
            .filter(user -> user.getStatus() == UserStatus.INVITED)
            .map(User::getId)
            .collect(Collectors.toSet());
    return new Context(
        organizationService.namesByIds(organizationIds),
        invitationService.expiryByUserId(invitedIds));
  }

  private static AdminUserResponse toResponse(User user, Context context) {
    UUID organizationId = user.getOrganizationId();
    return new AdminUserResponse(
        user.getId(),
        user.getEmail(),
        user.getDisplayName(),
        user.getRole(),
        user.getStatus(),
        user.getLanguage(),
        organizationId,
        organizationId == null ? null : context.organizationNames().get(organizationId),
        user.getLastLoginAt(),
        user.getStatus() == UserStatus.INVITED ? context.inviteExpiry().get(user.getId()) : null,
        user.getCreatedAt());
  }

  private record Context(Map<UUID, String> organizationNames, Map<UUID, Instant> inviteExpiry) {}
}
