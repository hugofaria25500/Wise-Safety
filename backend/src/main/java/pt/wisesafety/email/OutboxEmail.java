package pt.wisesafety.email;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.shared.persistence.BaseEntity;

/** One email waiting in (or already through) the outbox. */
@Entity
@Table(name = "email_outbox")
class OutboxEmail extends BaseEntity {

  /** Wait before each retry. After the last one fails, the email is {@code FAILED}. */
  static final List<Duration> RETRY_DELAYS =
      List.of(
          Duration.ofMinutes(1),
          Duration.ofMinutes(5),
          Duration.ofMinutes(30),
          Duration.ofHours(2));

  static final int MAX_ATTEMPTS = RETRY_DELAYS.size() + 1;

  private static final int MAX_ERROR_LENGTH = 1000;

  @Column(nullable = false, updatable = false, length = 254)
  private String recipient;

  @Column(nullable = false, updatable = false, length = 60)
  private String template;

  @Column(nullable = false, updatable = false, length = 5)
  private String language;

  @JdbcTypeCode(SqlTypes.JSON)
  @Column(nullable = false, updatable = false)
  private Map<String, String> params;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private OutboxEmailStatus status = OutboxEmailStatus.PENDING;

  @Column(nullable = false)
  private int attempts;

  @Column(name = "next_attempt_at", nullable = false)
  private Instant nextAttemptAt;

  @Column(name = "last_error", length = MAX_ERROR_LENGTH)
  private @Nullable String lastError;

  @Column(name = "sent_at")
  private @Nullable Instant sentAt;

  protected OutboxEmail() {
    // for JPA
  }

  OutboxEmail(
      String recipient, String template, String language, Map<String, String> params, Instant now) {
    this.recipient = recipient;
    this.template = template;
    this.language = language;
    this.params = Map.copyOf(params);
    this.nextAttemptAt = now;
  }

  void markSent(Instant now) {
    attempts++;
    status = OutboxEmailStatus.SENT;
    sentAt = now;
    // The params can hold a one-time link; once delivered they are no longer needed.
    params = Map.of();
    lastError = null;
  }

  /** Records a failed attempt and schedules the next one, or gives up after the last. */
  void markFailed(Instant now, String error) {
    attempts++;
    lastError = error.length() > MAX_ERROR_LENGTH ? error.substring(0, MAX_ERROR_LENGTH) : error;
    if (attempts >= MAX_ATTEMPTS) {
      status = OutboxEmailStatus.FAILED;
    } else {
      nextAttemptAt = now.plus(RETRY_DELAYS.get(attempts - 1));
    }
  }

  String getRecipient() {
    return recipient;
  }

  String getTemplate() {
    return template;
  }

  String getLanguage() {
    return language;
  }

  Map<String, String> getParams() {
    return params;
  }

  OutboxEmailStatus getStatus() {
    return status;
  }

  int getAttempts() {
    return attempts;
  }

  Instant getNextAttemptAt() {
    return nextAttemptAt;
  }

  @Nullable String getLastError() {
    return lastError;
  }
}
