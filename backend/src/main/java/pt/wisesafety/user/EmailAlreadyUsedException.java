package pt.wisesafety.user;

import pt.wisesafety.shared.error.ConflictException;

/** 409 — an account with this email already exists. */
public class EmailAlreadyUsedException extends ConflictException {

  public EmailAlreadyUsedException() {
    super("user.emailAlreadyUsed", "An account with this email already exists.");
  }
}
