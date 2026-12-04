package com.example.app.shared.security;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Security settings under {@code app.security.*} in application.yml. Validated at startup: the app
 * refuses to start with a missing or too-short JWT secret.
 */
@Validated
@ConfigurationProperties("app.security")
public record SecurityProperties(
    @Valid Jwt jwt, @Valid Cors cors, @Valid RefreshCookie refreshCookie) {

  /**
   * @param secret HMAC key, at least 32 characters (256 bits). Always from the environment.
   * @param issuer value of the {@code iss} claim
   * @param accessTokenTtl lifetime of access tokens (short, e.g. 15m)
   * @param refreshTokenTtl lifetime of refresh tokens (e.g. 7d)
   */
  public record Jwt(
      @NotBlank @Size(min = 32) String secret,
      @NotBlank String issuer,
      @NotNull Duration accessTokenTtl,
      @NotNull Duration refreshTokenTtl) {}

  /**
   * @param allowedOrigins exact origins allowed to call the API from a browser
   */
  public record Cors(@NotEmpty List<String> allowedOrigins) {}

  /**
   * @param secure send the refresh cookie only over HTTPS (true everywhere except local HTTP)
   */
  public record RefreshCookie(boolean secure) {}
}
