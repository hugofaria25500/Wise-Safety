package pt.wisesafety.email;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;

class OutboxEmailTest {

  private static final Instant NOW = Instant.parse("2026-12-04T10:00:00Z");

  private static OutboxEmail newEmail() {
    return new OutboxEmail("ana@example.com", "invitation", "pt-PT", Map.of(), NOW);
  }

  @Test
  void newEmailIsDueImmediately() {
    OutboxEmail email = newEmail();

    assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.PENDING);
    assertThat(email.getNextAttemptAt()).isEqualTo(NOW);
  }

  @Test
  void failuresAreRetriedWithGrowingDelaysThenGivenUp() {
    OutboxEmail email = newEmail();

    email.markFailed(NOW, "down");
    assertThat(email.getNextAttemptAt()).isEqualTo(NOW.plus(Duration.ofMinutes(1)));
    email.markFailed(NOW, "down");
    assertThat(email.getNextAttemptAt()).isEqualTo(NOW.plus(Duration.ofMinutes(5)));
    email.markFailed(NOW, "down");
    assertThat(email.getNextAttemptAt()).isEqualTo(NOW.plus(Duration.ofMinutes(30)));
    email.markFailed(NOW, "down");
    assertThat(email.getNextAttemptAt()).isEqualTo(NOW.plus(Duration.ofHours(2)));
    assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.PENDING);

    email.markFailed(NOW, "down");

    assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.FAILED);
    assertThat(email.getAttempts()).isEqualTo(5);
  }

  @Test
  void longErrorsAreTruncatedToTheColumnSize() {
    OutboxEmail email = newEmail();

    email.markFailed(NOW, "x".repeat(5000));

    assertThat(email.getLastError()).hasSize(1000);
  }

  @Test
  void sentEmailClearsThePreviousError() {
    OutboxEmail email = newEmail();
    email.markFailed(NOW, "down");

    email.markSent(NOW);

    assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.SENT);
    assertThat(email.getLastError()).isNull();
    assertThat(email.getAttempts()).isEqualTo(2);
  }
}
