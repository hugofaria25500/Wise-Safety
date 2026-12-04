package pt.wisesafety.auth;

import pt.wisesafety.shared.error.UnauthorizedException;

/** 401 — wrong email or password. Deliberately does not say which one. */
class InvalidCredentialsException extends UnauthorizedException {

  InvalidCredentialsException() {
    super("auth.invalidCredentials", "Invalid email or password.");
  }
}
