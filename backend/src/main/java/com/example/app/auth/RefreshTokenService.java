package com.example.app.auth;

import com.example.app.shared.security.SecurityProperties;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Refresh-token lifecycle: issue, rotate (one-time use) and revoke. A token that is used twice
 * means it was probably stolen, so its whole family is revoked and both parties must log in again.
 */
@Service
@Transactional(readOnly = true)
public class RefreshTokenService {

  private static final Logger log = LoggerFactory.getLogger(RefreshTokenService.class);
  private static final int TOKEN_BYTES = 32;

  private final RefreshTokenRepository repository;
  private final SecurityProperties properties;
  private final Clock clock;
  private final SecureRandom random = new SecureRandom();

  public RefreshTokenService(
      RefreshTokenRepository repository, SecurityProperties properties, Clock clock) {
    this.repository = repository;
    this.properties = properties;
    this.clock = clock;
  }

  /** Starts a new token family (on login/register). Returns the raw token for the cookie. */
  @Transactional
  public String issue(UUID userId) {
    return create(userId, UUID.randomUUID());
  }

  /**
   * Exchanges a valid token for a new one in the same family. {@code noRollbackFor} keeps the
   * family revocation committed even though the method then throws.
   */
  @Transactional(noRollbackFor = InvalidRefreshTokenException.class)
  public Rotation rotate(String rawToken) {
    Instant now = clock.instant();
    RefreshToken current =
        repository.findByTokenHash(hash(rawToken)).orElseThrow(InvalidRefreshTokenException::new);

    if (current.isRevoked()) {
      log.warn(
          "Refresh token reuse detected; revoking family {} of user {}",
          current.getFamilyId(),
          current.getUserId());
      repository.revokeFamily(current.getFamilyId(), now);
      throw new InvalidRefreshTokenException();
    }
    if (current.isExpired(now)) {
      throw new InvalidRefreshTokenException();
    }

    current.revoke(now);
    String next = create(current.getUserId(), current.getFamilyId());
    return new Rotation(current.getUserId(), next);
  }

  /** Logout: revokes the token's family. Unknown tokens are ignored (logout is idempotent). */
  @Transactional
  public void revoke(String rawToken) {
    repository
        .findByTokenHash(hash(rawToken))
        .ifPresent(token -> repository.revokeFamily(token.getFamilyId(), clock.instant()));
  }

  private String create(UUID userId, UUID familyId) {
    byte[] bytes = new byte[TOKEN_BYTES];
    random.nextBytes(bytes);
    String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    Instant expiresAt = clock.instant().plus(properties.jwt().refreshTokenTtl());
    repository.save(new RefreshToken(userId, hash(raw), familyId, expiresAt));
    return raw;
  }

  static String hash(String rawToken) {
    try {
      byte[] digest =
          MessageDigest.getInstance("SHA-256").digest(rawToken.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 not available", e);
    }
  }

  /** Result of a rotation: who the token belongs to and the new raw token. */
  public record Rotation(UUID userId, String refreshToken) {}
}
