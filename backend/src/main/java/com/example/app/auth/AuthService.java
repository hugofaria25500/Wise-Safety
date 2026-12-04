package com.example.app.auth;

import com.example.app.auth.dto.AuthResponse;
import com.example.app.auth.dto.LoginRequest;
import com.example.app.auth.dto.RegisterRequest;
import com.example.app.shared.security.AccessTokenService;
import com.example.app.shared.security.AccessTokenService.AccessToken;
import com.example.app.user.User;
import com.example.app.user.UserMapper;
import com.example.app.user.UserService;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Login, registration, token refresh and logout. */
@Service
public class AuthService {

  private static final Logger log = LoggerFactory.getLogger(AuthService.class);

  private final UserService userService;
  private final UserMapper userMapper;
  private final PasswordEncoder passwordEncoder;
  private final AccessTokenService accessTokenService;
  private final RefreshTokenService refreshTokenService;
  // Compared against when the email is unknown, so both cases take the same time
  // (prevents discovering registered emails by measuring response times).
  private final String dummyPasswordHash;

  public AuthService(
      UserService userService,
      UserMapper userMapper,
      PasswordEncoder passwordEncoder,
      AccessTokenService accessTokenService,
      RefreshTokenService refreshTokenService) {
    this.userService = userService;
    this.userMapper = userMapper;
    this.passwordEncoder = passwordEncoder;
    this.accessTokenService = accessTokenService;
    this.refreshTokenService = refreshTokenService;
    this.dummyPasswordHash = passwordEncoder.encode("timing-attack-protection");
  }

  @Transactional
  public AuthResult register(RegisterRequest request) {
    User user = userService.register(request.email(), request.password(), request.displayName());
    log.info("User registered: {}", user.getId());
    return authenticate(user, refreshTokenService.issue(user.getId()));
  }

  @Transactional
  public AuthResult login(LoginRequest request) {
    Optional<User> user = userService.findByEmail(request.email());
    String hash = user.map(User::getPasswordHash).orElse(dummyPasswordHash);
    boolean passwordMatches = passwordEncoder.matches(request.password(), hash);
    if (user.isEmpty() || !passwordMatches) {
      log.info("Login failed");
      throw new InvalidCredentialsException();
    }
    log.info("Login succeeded: {}", user.get().getId());
    return authenticate(user.get(), refreshTokenService.issue(user.get().getId()));
  }

  @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
  public AuthResult refresh(String refreshToken) {
    RefreshTokenService.Rotation rotation = refreshTokenService.rotate(refreshToken);
    return authenticate(userService.getById(rotation.userId()), rotation.refreshToken());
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
