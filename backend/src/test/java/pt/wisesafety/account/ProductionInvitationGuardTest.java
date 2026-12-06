package pt.wisesafety.account;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Duration;
import org.junit.jupiter.api.Test;

class ProductionInvitationGuardTest {

  private static InvitationProperties properties(boolean emailEnabled) {
    return new InvitationProperties(emailEnabled, Duration.ofHours(72), "https://site.test", null);
  }

  @Test
  void shouldRefuseToStartWhenInvitationEmailsAreOff() {
    assertThatThrownBy(() -> new ProductionInvitationGuard(properties(false)))
        .isInstanceOf(IllegalStateException.class);
  }

  @Test
  void shouldStartWhenInvitationEmailsAreOn() {
    assertThatCode(() -> new ProductionInvitationGuard(properties(true)))
        .doesNotThrowAnyException();
  }
}
