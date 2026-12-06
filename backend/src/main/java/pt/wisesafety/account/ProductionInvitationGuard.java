package pt.wisesafety.account;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Stops production from starting with invitation emails off. An environment variable or command
 * line argument can override {@code application-prod.yml}, and with the flag off every invited
 * account would be active at once with one shared password.
 */
@Component
@Profile("prod")
class ProductionInvitationGuard {

  ProductionInvitationGuard(InvitationProperties properties) {
    if (!properties.emailEnabled()) {
      throw new IllegalStateException("app.invitations.email-enabled must be true in production");
    }
  }
}
