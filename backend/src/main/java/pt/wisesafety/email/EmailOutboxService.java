package pt.wisesafety.email;

import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import pt.wisesafety.email.EmailRenderer.RenderedEmail;

/**
 * Transactional email through an outbox (ADR 0007): {@link #enqueue} stores the email with the
 * business change; {@link #sendDueEmails} sends stored emails later, with retries and a daily cap.
 */
@Service
public class EmailOutboxService {

  private static final Logger log = LoggerFactory.getLogger(EmailOutboxService.class);

  private final OutboxEmailRepository repository;
  private final EmailRenderer renderer;
  private final JavaMailSender mailSender;
  private final EmailProperties properties;
  private final TransactionTemplate transaction;
  private final Clock clock;

  EmailOutboxService(
      OutboxEmailRepository repository,
      EmailRenderer renderer,
      JavaMailSender mailSender,
      EmailProperties properties,
      TransactionTemplate transaction,
      Clock clock) {
    this.repository = repository;
    this.renderer = renderer;
    this.mailSender = mailSender;
    this.properties = properties;
    this.transaction = transaction;
    this.clock = clock;
  }

  /**
   * Stores an email to be sent. Must run inside the caller's transaction, so the email exists only
   * if the business change is committed.
   *
   * @param template name of the files in {@code templates/email/} (without extension)
   * @param language {@code pt-PT} or {@code en}
   */
  @Transactional(propagation = Propagation.MANDATORY)
  public void enqueue(
      String recipient, String template, String language, Map<String, String> params) {
    repository.save(new OutboxEmail(recipient, template, language, params, clock.instant()));
  }

  /** Sends due emails, one per transaction, until the batch size or today's limit is reached. */
  public int sendDueEmails() {
    Instant startOfDay = clock.instant().truncatedTo(ChronoUnit.DAYS);
    long sentToday = repository.countBySentAtGreaterThanEqual(startOfDay);
    long allowed = Math.min(properties.batchSize(), properties.dailyLimit() - sentToday);
    int processed = 0;
    while (processed < allowed && Boolean.TRUE.equals(transaction.execute(status -> sendNext()))) {
      processed++;
    }
    return processed;
  }

  /** Locks, sends and updates the next due email. Returns false when there is none. */
  private boolean sendNext() {
    Optional<OutboxEmail> next = repository.lockNextDue(clock.instant());
    next.ifPresent(this::send);
    return next.isPresent();
  }

  private void send(OutboxEmail email) {
    try {
      RenderedEmail rendered =
          renderer.render(email.getTemplate(), email.getLanguage(), email.getParams());
      mailSender.send(message -> {
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(properties.from());
        helper.setTo(email.getRecipient());
        helper.setSubject(rendered.subject());
        helper.setText(rendered.text(), rendered.html());
      });
      email.markSent(clock.instant());
    } catch (RuntimeException e) { // MailException, or a template that can't be rendered
      // Params may hold one-time links: log only the id and template, never the content.
      log.warn("Email {} ({}) failed: {}", email.getId(), email.getTemplate(), e.getMessage());
      email.markFailed(clock.instant(), String.valueOf(e.getMessage()));
    }
  }
}
