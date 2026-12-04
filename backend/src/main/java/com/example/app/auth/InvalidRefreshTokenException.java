package com.example.app.auth;

import com.example.app.shared.error.UnauthorizedException;

/** 401 — the refresh token is missing, unknown, expired or revoked. The user must log in again. */
class InvalidRefreshTokenException extends UnauthorizedException {

  InvalidRefreshTokenException() {
    super("auth.invalidRefreshToken", "Session expired. Please log in again.");
  }
}
