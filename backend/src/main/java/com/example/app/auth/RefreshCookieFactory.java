package com.example.app.auth;

import com.example.app.shared.security.SecurityProperties;
import java.time.Duration;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/**
 * Builds the refresh-token cookie: httpOnly (JavaScript can't read it), SameSite=Strict (not sent
 * cross-site) and scoped to the auth endpoints only.
 */
@Component
class RefreshCookieFactory {

  static final String NAME = "refresh_token";
  private static final String PATH = "/api/v1/auth";

  private final SecurityProperties properties;

  RefreshCookieFactory(SecurityProperties properties) {
    this.properties = properties;
  }

  ResponseCookie create(String rawToken) {
    return build(rawToken, properties.jwt().refreshTokenTtl());
  }

  ResponseCookie clear() {
    return build("", Duration.ZERO);
  }

  private ResponseCookie build(String value, Duration maxAge) {
    return ResponseCookie.from(NAME, value)
        .httpOnly(true)
        .secure(properties.refreshCookie().secure())
        .sameSite("Strict")
        .path(PATH)
        .maxAge(maxAge)
        .build();
  }
}
