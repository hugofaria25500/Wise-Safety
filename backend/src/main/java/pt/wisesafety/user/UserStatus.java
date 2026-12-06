package pt.wisesafety.user;

/** Where an account is in its life: invited, active or disabled by an admin. */
public enum UserStatus {
  /** Invitation sent, not accepted yet: no password, can't log in. */
  INVITED,
  ACTIVE,
  /** Switched off by an admin: can't log in, history is kept. */
  DISABLED
}
