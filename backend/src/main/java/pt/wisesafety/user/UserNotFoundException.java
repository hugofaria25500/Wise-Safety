package pt.wisesafety.user;

import pt.wisesafety.shared.error.NotFoundException;

/** 404 — the user does not exist. */
public class UserNotFoundException extends NotFoundException {

  public UserNotFoundException() {
    super("user.notFound", "User not found.");
  }
}
