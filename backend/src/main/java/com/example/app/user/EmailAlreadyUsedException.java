package com.example.app.user;

import com.example.app.shared.error.ConflictException;

/** 409 — an account with this email already exists. */
public class EmailAlreadyUsedException extends ConflictException {

  public EmailAlreadyUsedException() {
    super("user.emailAlreadyUsed", "An account with this email already exists.");
  }
}
