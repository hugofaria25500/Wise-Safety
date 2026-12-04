package pt.wisesafety.user;

/** User roles. Stored as text; exposed in the JWT {@code roles} claim. */
public enum Role {
  USER,
  ADMIN
}
