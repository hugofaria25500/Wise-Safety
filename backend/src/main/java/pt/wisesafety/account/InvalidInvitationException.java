package pt.wisesafety.account;

import org.springframework.http.HttpStatus;
import pt.wisesafety.shared.error.ApiException;

/** 410 — the invitation link is unknown, expired or already used (one answer for all three). */
public class InvalidInvitationException extends ApiException {

  public InvalidInvitationException() {
    super(
        HttpStatus.GONE,
        "auth.tokenInvalidOrExpired",
        "This invitation link is invalid or has expired.");
  }
}
