package pt.wisesafety.email;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Runs the outbox sender on a fixed delay. Off in tests, which call the service directly. */
@Component
@EnableScheduling
@ConditionalOnProperty(
    name = "app.mail.scheduler-enabled",
    havingValue = "true",
    matchIfMissing = true)
class EmailSendScheduler {

  private final EmailOutboxService outbox;

  EmailSendScheduler(EmailOutboxService outbox) {
    this.outbox = outbox;
  }

  @Scheduled(fixedDelayString = "${app.mail.send-interval:30s}", initialDelayString = "10s")
  void sendDueEmails() {
    outbox.sendDueEmails();
  }
}
