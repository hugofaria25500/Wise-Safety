package pt.wisesafety.account;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.jspecify.annotations.Nullable;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Invitation settings under {@code app.invitations.*}.
 *
 * @param emailEnabled {@code true}: an invitation sends an email and the account stays INVITED
 *     until it is accepted. {@code false} (testing only): no email is sent and the account is
 *     ACTIVE at once, with {@code defaultPassword}. Production must keep this {@code true}.
 * @param validity how long an invitation link works (72 hours)
 * @param baseUrl public address of the website, used to build the link in the email
 * @param defaultPassword password given to accounts created while {@code emailEnabled} is false
 */
@Validated
@ConfigurationProperties("app.invitations")
record InvitationProperties(
    boolean emailEnabled,
    @NotNull Duration validity,
    @NotBlank String baseUrl,
    @Nullable String defaultPassword) {

  @AssertTrue(
      message =
          "app.invitations.default-password (8+ characters) is required when email is disabled")
  boolean isDefaultPasswordSetWhenEmailDisabled() {
    return emailEnabled || (defaultPassword != null && defaultPassword.length() >= 8);
  }
}
