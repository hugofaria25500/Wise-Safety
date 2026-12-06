package pt.wisesafety.account;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.util.Base64;
import java.util.Collection;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.account.dto.InviteUserRequest;
import pt.wisesafety.email.EmailOutboxService;
import pt.wisesafety.organization.OrganizationService;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.shared.security.TokenHasher;
import pt.wisesafety.user.User;
import pt.wisesafety.user.UserService;
import pt.wisesafety.user.UserStatus;

/**
 * Invitation-only access: an admin invites someone by email, the person opens the link within the
 * validity period (72 hours) and chooses a password, and only then is the account ACTIVE.
 *
 * <p>When {@code app.invitations.email-enabled} is false (testing), no email is sent and the
 * account is ACTIVE at once with a default password.
 */
@Service
public class InvitationService {

  private static final Logger log = LoggerFactory.getLogger(InvitationService.class);
  private static final int TOKEN_BYTES = 32;

  private final UserService userService;
  private final OrganizationService organizationService;
  private final AccountTokenRepository tokens;
  private final EmailOutboxService emailOutbox;
  private final InvitationProperties properties;
  private final Clock clock;
  private final SecureRandom random = new SecureRandom();

  InvitationService(
      UserService userService,
      OrganizationService organizationService,
      AccountTokenRepository tokens,
      EmailOutboxService emailOutbox,
      InvitationProperties properties,
      Clock clock) {
    this.userService = userService;
    this.organizationService = organizationService;
    this.tokens = tokens;
    this.emailOutbox = emailOutbox;
    this.properties = properties;
    this.clock = clock;
  }

  /** Creates the account and sends the invitation (or activates it, when email is disabled). */
  @Transactional
  public User invite(InviteUserRequest request) {
    if (request.organizationId() != null) {
      organizationService.requireExists(request.organizationId());
    }
    User user =
        userService.invite(
            request.email(), request.displayName(), request.language(), request.organizationId());
    deliver(user);
    return user;
  }

  /** Sends a new link; the previous one stops working. Only for accounts still INVITED. */
  @Transactional
  public User resend(UUID userId) {
    User user = userService.getById(userId);
    if (user.getStatus() != UserStatus.INVITED) {
      throw new BusinessRuleException(
          "user.notInvited", "This account is not waiting for an invitation.");
    }
    deliver(user);
    return user;
  }

  /**
   * Accepts an invitation: sets the password and activates the account. A link that is unknown,
   * expired or already used gets the same answer.
   */
  @Transactional
  public User accept(String rawToken, String rawPassword) {
    Instant now = clock.instant();
    AccountToken token =
        tokens
            .findByTokenHashAndType(TokenHasher.sha256Hex(rawToken), AccountTokenType.INVITE)
            .filter(found -> found.isUsable(now))
            .orElseThrow(InvalidInvitationException::new);
    User user = userService.getById(token.getUserId());
    if (user.getStatus() != UserStatus.INVITED) {
      throw new InvalidInvitationException();
    }
    userService.activate(user, rawPassword);
    token.markUsed(now);
    log.info("Invitation accepted: {}", user.getId());
    return user;
  }

  /** When the current link of each INVITED user stops working (users without a link are absent). */
  public Map<UUID, Instant> expiryByUserId(Collection<UUID> userIds) {
    Map<UUID, Instant> expiry = new HashMap<>();
    tokens
        .findByUserIdInAndTypeAndUsedAtIsNull(userIds, AccountTokenType.INVITE)
        .forEach(token -> expiry.merge(token.getUserId(), token.getExpiresAt(), this::later));
    return expiry;
  }

  private Instant later(Instant a, Instant b) {
    return a.isAfter(b) ? a : b;
  }

  private void deliver(User user) {
    Instant now = clock.instant();
    tokens.invalidateOpen(user.getId(), AccountTokenType.INVITE, now);
    String defaultPassword = properties.defaultPassword();
    if (!properties.emailEnabled() && defaultPassword != null) {
      userService.activate(user, defaultPassword);
      log.warn(
          "Invitation emails are disabled: account {} activated with the default password",
          user.getId());
      return;
    }
    byte[] bytes = new byte[TOKEN_BYTES];
    random.nextBytes(bytes);
    String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    tokens.save(
        new AccountToken(
            user.getId(),
            AccountTokenType.INVITE,
            TokenHasher.sha256Hex(rawToken),
            now.plus(properties.validity())));
    emailOutbox.enqueue(
        user.getEmail(),
        "invitation",
        user.getLanguage(),
        Map.of(
            "name", user.getDisplayName(),
            "link", properties.baseUrl() + "/convite/" + rawToken,
            "hours", String.valueOf(properties.validity().toHours())));
  }
}
