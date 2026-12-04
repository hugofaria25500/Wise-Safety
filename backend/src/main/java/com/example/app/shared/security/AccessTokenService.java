package com.example.app.shared.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

/** Issues short-lived access tokens (JWT). The subject is the user id. */
@Service
public class AccessTokenService {

  private final JwtEncoder encoder;
  private final SecurityProperties properties;
  private final Clock clock;

  public AccessTokenService(JwtEncoder encoder, SecurityProperties properties, Clock clock) {
    this.encoder = encoder;
    this.properties = properties;
    this.clock = clock;
  }

  public AccessToken issue(UUID userId, List<String> roles) {
    Instant now = clock.instant();
    Duration ttl = properties.jwt().accessTokenTtl();
    Instant expiresAt = now.plus(ttl);
    JwtClaimsSet claims =
        JwtClaimsSet.builder()
            .issuer(properties.jwt().issuer())
            .subject(userId.toString())
            .issuedAt(now)
            .expiresAt(expiresAt)
            .claim(JwtConfig.ROLES_CLAIM, roles)
            .build();
    JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
    String value = encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    return new AccessToken(value, ttl.toSeconds());
  }

  /** An encoded JWT and its lifetime in seconds. */
  public record AccessToken(String value, long expiresInSeconds) {}
}
