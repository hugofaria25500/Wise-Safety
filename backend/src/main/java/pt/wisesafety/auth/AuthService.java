package pt.wisesafety.auth;

import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.account.InvitationService;
import pt.wisesafety.account.dto.AcceptInvitationRequest;
import pt.wisesafety.auth.dto.AuthResponse;
import pt.wisesafety.auth.dto.LoginRequest;
import pt.wisesafety.auth.dto.RegisterRequest;
import pt.wisesafety.shared.security.AccessTokenService;
import pt.wisesafety.shared.security.AccessTokenService.AccessToken;
import pt.wisesafety.user.User;
import pt.wisesafety.user.UserMapper;
import pt.wisesafety.user.UserService;
import pt.wisesafety.user.UserStatus;

/** Login, registration, token refresh and logout. */
@Service
public class AuthService {

  private static final Logger log = LoggerFactory.getLogger(AuthService.class);

  private final UserService userService;
  private final UserMapper userMapper;
  private final PasswordEncoder passwordEncoder;
  private final AccessTokenService accessTokenService;
  private final RefreshTokenService refreshTokenService;
  private final InvitationService invitationService;
  // Compared against when the email is unknown, so both cases take the same time
  // (prevents discovering registered emails by measuring response times).
  private final String dummyPasswordHash;

  public AuthService(
      UserService userService,
      UserMapper userMapper,
      PasswordEncoder passwordEncoder,
      AccessTokenService accessTokenService,
      RefreshTokenService refreshTokenService,
      InvitationService invitationService) {
    this.userService = userService;
    this.userMapper = userMapper;
    this.passwordEncoder = passwordEncoder;
    this.accessTokenService = accessTokenService;
    this.refreshTokenService = refreshTokenService;
    this.invitationService = invitationService;
    this.dummyPasswordHash = passwordEncoder.encode("timing-attack-protection");
  }

  @Transactional
  public AuthResult register(RegisterRequest request) {
    User user = userService.register(request.email(), request.password(), request.displayName());
    log.info("User registered: {}", user.getId());
    return authenticate(user, refreshTokenService.issue(user.getId()));
  }

  /** Accepting an invitation chooses the password, activates the account and logs the user in. */
  @Transactional
  public AuthResult acceptInvitation(AcceptInvitationRequest request) {
    User user = invitationService.accept(request.token(), request.password());
    userService.recordLogin(user);
    return authenticate(user, refreshTokenService.issue(user.getId()));
  }

  @Transactional
  public AuthResult login(LoginRequest request) {
    Optional<User> user = userService.findByEmail(request.email());
    // Invited and disabled accounts can't log in; they get the same answer as a wrong password.
    Optional<User> active = user.filter(found -> found.getStatus() == UserStatus.ACTIVE);
    String hash = active.map(User::getPasswordHash).orElse(dummyPasswordHash);
    boolean passwordMatches = passwordEncoder.matches(request.password(), hash);
    if (active.isEmpty() || !passwordMatches) {
      log.info("Login failed");
      throw new InvalidCredentialsException();
    }
    log.info("Login succeeded: {}", active.get().getId());
    userService.recordLogin(active.get());
    return authenticate(active.get(), refreshTokenService.issue(active.get().getId()));
  }

  @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
  public AuthResult refresh(String refreshToken) {
    RefreshTokenService.Rotation rotation = refreshTokenService.rotate(refreshToken);
    User user = userService.getById(rotation.userId());
    if (user.getStatus() != UserStatus.ACTIVE) {
      // A disabled account loses its session at the next refresh (the access token lasts minutes).
      throw new InvalidRefreshTokenException();
    }
    return authenticate(user, rotation.refreshToken());
  }

  @Transactional
  public void logout(String refreshToken) {
    refreshTokenService.revoke(refreshToken);
  }

  private AuthResult authenticate(User user, String refreshToken) {
    AccessToken accessToken =
        accessTokenService.issue(user.getId(), List.of(user.getRole().name()));
    AuthResponse response =
        new AuthResponse(
            accessToken.value(),
            "Bearer",
            accessToken.expiresInSeconds(),
            userMapper.toResponse(user));
    return new AuthResult(response, refreshToken);
  }

  /** Body for the client plus the refresh token that goes into the cookie. */
  public record AuthResult(AuthResponse response, String refreshToken) {}
}
