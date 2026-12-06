package pt.wisesafety.email;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.jayway.jsonpath.JsonPath;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.support.TransactionTemplate;
import org.testcontainers.containers.GenericContainer;
import pt.wisesafety.support.IntegrationTest;
import pt.wisesafety.support.TestcontainersConfiguration;

/** The outbox end to end: stored in a transaction, rendered, and delivered to a real SMTP inbox. */
class EmailOutboxIT extends IntegrationTest {

  private final HttpClient http = HttpClient.newHttpClient();

  @Autowired private EmailOutboxService outbox;
  @Autowired private OutboxEmailRepository repository;
  @Autowired private TransactionTemplate transaction;

  @Autowired
  @Qualifier("mailContainer")
  private GenericContainer<?> mailpit;

  @BeforeEach
  void emptyOutboxAndInbox() throws Exception {
    repository.deleteAll();
    http.send(
        HttpRequest.newBuilder(mailpitApi("/api/v1/messages")).DELETE().build(),
        HttpResponse.BodyHandlers.discarding());
  }

  @Test
  void deliversAQueuedEmailInTheRecipientsLanguage() throws Exception {
    transaction.executeWithoutResult(status ->
        outbox.enqueue("ana@example.com", "test-message", "pt-PT", Map.of("name", "Ana")));

    int sent = outbox.sendDueEmails();

    assertThat(sent).isEqualTo(1);
    String inbox = get("/api/v1/messages");
    assertThat(JsonPath.<String>read(inbox, "$.messages[0].Subject")).isEqualTo("Assunto de teste");
    assertThat(JsonPath.<String>read(inbox, "$.messages[0].To[0].Address"))
        .isEqualTo("ana@example.com");
    String id = JsonPath.read(inbox, "$.messages[0].ID");
    String message = get("/api/v1/message/" + id);
    assertThat(JsonPath.<String>read(message, "$.Text")).contains("Olá Ana");
    assertThat(JsonPath.<String>read(message, "$.HTML"))
        .contains("Olá Ana", "Este email foi enviado automaticamente");
    assertThat(repository.findAll())
        .extracting(OutboxEmail::getStatus)
        .containsExactly(OutboxEmailStatus.SENT);
  }

  @Test
  void rendersTheInvitationWithItsLinkAndValidity() throws Exception {
    String link = "http://localhost:3000/convite/abc-123_XYZ";
    transaction.executeWithoutResult(status ->
        outbox.enqueue(
            "ana@example.com",
            "invitation",
            "pt-PT",
            Map.of("name", "Ana", "link", link, "hours", "72")));

    outbox.sendDueEmails();

    String id = JsonPath.read(get("/api/v1/messages"), "$.messages[0].ID");
    String message = get("/api/v1/message/" + id);
    assertThat(JsonPath.<String>read(message, "$.Subject"))
        .isEqualTo("Foste convidado para a formação da WiseSafety");
    assertThat(JsonPath.<String>read(message, "$.Text")).contains("Olá Ana", link, "72 horas");
    assertThat(JsonPath.<String>read(message, "$.HTML"))
        .contains("Ativar o meu acesso", "href=\"" + link + "\"");
  }

  @Test
  void escapesUserDataInTheHtml() throws Exception {
    transaction.executeWithoutResult(status ->
        outbox.enqueue(
            "ana@example.com", "test-message", "en", Map.of("name", "<script>x</script>")));

    outbox.sendDueEmails();

    String id = JsonPath.read(get("/api/v1/messages"), "$.messages[0].ID");
    String html = JsonPath.read(get("/api/v1/message/" + id), "$.HTML");
    assertThat(html).contains("Hello &lt;script&gt;").doesNotContain("<script>x");
  }

  @Test
  void anEmailIsNeverStoredOutsideATransaction() {
    assertThatThrownBy(() -> outbox.enqueue("ana@example.com", "test-message", "en", Map.of()))
        .isInstanceOf(IllegalTransactionStateException.class);
  }

  @Test
  void anEmailThatCantBeRenderedIsScheduledForRetry() {
    transaction.executeWithoutResult(
        status -> outbox.enqueue("ana@example.com", "no-such-template", "en", Map.of()));

    outbox.sendDueEmails();

    List<OutboxEmail> emails = repository.findAll();
    assertThat(emails)
        .singleElement()
        .satisfies(email -> {
          assertThat(email.getStatus()).isEqualTo(OutboxEmailStatus.PENDING);
          assertThat(email.getAttempts()).isEqualTo(1);
          assertThat(email.getLastError()).isNotBlank();
        });
  }

  private URI mailpitApi(String path) {
    return URI.create(
        "http://"
            + mailpit.getHost()
            + ":"
            + mailpit.getMappedPort(TestcontainersConfiguration.MAILPIT_API_PORT)
            + path);
  }

  private String get(String path) throws Exception {
    return http.send(
            HttpRequest.newBuilder(mailpitApi(path)).GET().build(),
            HttpResponse.BodyHandlers.ofString())
        .body();
  }
}
