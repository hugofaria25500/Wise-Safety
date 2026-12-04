package pt.wisesafety.email;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessagePreparator;
import org.springframework.transaction.support.TransactionCallback;
import org.springframework.transaction.support.TransactionTemplate;
import pt.wisesafety.email.EmailRenderer.RenderedEmail;

class EmailOutboxServiceTest {

  private static final Instant NOW = Instant.parse("2026-12-04T10:00:00Z");
  private static final Instant START_OF_DAY = Instant.parse("2026-12-04T00:00:00Z");

  private final OutboxEmailRepository repository = mock(OutboxEmailRepository.class);
  private final EmailRenderer renderer = mock(EmailRenderer.class);
  private final JavaMailSender mailSender = mock(JavaMailSender.class);
  private final TransactionTemplate transaction = mock(TransactionTemplate.class);
  private EmailOutboxService service;

  @BeforeEach
  void setUp() {
    service = serviceWith(new EmailProperties("WiseSafety <no-reply@example.com>", 10, 3));
    when(transaction.execute(any()))
        .thenAnswer(call -> call.<TransactionCallback<?>>getArgument(0).doInTransaction(null));
    when(renderer.render(any(), any(), any()))
        .thenReturn(new RenderedEmail("Subject", "<p>Hi</p>", "Hi"));
  }

  private EmailOutboxService serviceWith(EmailProperties properties) {
    return new EmailOutboxService(
        repository,
        renderer,
        mailSender,
        properties,
        transaction,
        Clock.fixed(NOW, ZoneOffset.UTC));
  }

  private static OutboxEmail dueEmail() {
    return new OutboxEmail("ana@example.com", "invitation", "pt-PT", Map.of(), NOW);
  }

  @Test
  void sendsAtMostOneBatch() {
    when(repository.lockNextDue(NOW)).thenAnswer(call -> Optional.of(dueEmail()));

    int sent = service.sendDueEmails();

    assertThat(sent).isEqualTo(3);
  }

  @Test
  void stopsWhenNothingIsDue() {
    when(repository.lockNextDue(NOW))
        .thenReturn(Optional.of(dueEmail()))
        .thenReturn(Optional.empty());

    int sent = service.sendDueEmails();

    assertThat(sent).isEqualTo(1);
  }

  @Test
  void neverExceedsTheDailyLimit() {
    when(repository.countBySentAtGreaterThanEqual(START_OF_DAY)).thenReturn(9L);
    when(repository.lockNextDue(NOW)).thenAnswer(call -> Optional.of(dueEmail()));

    int sent = service.sendDueEmails();

    assertThat(sent).isEqualTo(1);
  }

  @Test
  void sendsNothingOnceTheDailyLimitIsReached() {
    when(repository.countBySentAtGreaterThanEqual(START_OF_DAY)).thenReturn(10L);

    int sent = service.sendDueEmails();

    assertThat(sent).isZero();
    verify(repository, never()).lockNextDue(any());
  }

  @Test
  void aFailedSendIsScheduledForRetry() {
    OutboxEmail email = dueEmail();
    when(repository.lockNextDue(NOW)).thenReturn(Optional.of(email)).thenReturn(Optional.empty());
    doThrow(new MailSendException("SMTP down"))
        .when(mailSender)
        .send(any(MimeMessagePreparator.class));

    service.sendDueEmails();

    assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.PENDING);
    assertThat(email.getAttempts()).isEqualTo(1);
    assertThat(email.getLastError()).isEqualTo("SMTP down");
  }

  @Test
  void aSuccessfulSendMarksTheEmailSent() {
    OutboxEmail email = dueEmail();
    when(repository.lockNextDue(NOW)).thenReturn(Optional.of(email)).thenReturn(Optional.empty());

    service.sendDueEmails();

    verify(mailSender).send(any(MimeMessagePreparator.class));
    assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.SENT);
  }
}
