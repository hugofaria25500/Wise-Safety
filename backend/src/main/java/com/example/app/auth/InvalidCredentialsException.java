package com.example.app.auth;

import com.example.app.shared.error.UnauthorizedException;

/** 401 — wrong email or password. Deliberately does not say which one. */
class InvalidCredentialsException extends UnauthorizedException {

  InvalidCredentialsException() {
    super("auth.invalidCredentials", "Invalid email or password.");
  }
}
