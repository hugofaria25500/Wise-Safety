package com.example.app.user;

import com.example.app.shared.error.NotFoundException;

/** 404 — the user does not exist. */
public class UserNotFoundException extends NotFoundException {

  public UserNotFoundException() {
    super("user.notFound", "User not found.");
  }
}
