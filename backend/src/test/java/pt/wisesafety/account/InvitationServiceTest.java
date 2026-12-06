package pt.wisesafety.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pt.wisesafety.account.dto.InviteUserRequest;
import pt.wisesafety.email.EmailOutboxService;
import pt.wisesafety.organization.OrganizationService;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.shared.security.TokenHasher;
import pt.wisesafety.user.User;
import pt.wisesafety.user.UserService;
import pt.wisesafety.user.UserStatus;

@ExtendWith(MockitoExtension.class)
class InvitationServiceTest {

  private static final Instant NOW = Instant.parse("2026-12-06T10:00:00Z");
  private static final InviteUserRequest REQUEST =
      new InviteUserRequest("ana@example.com", "Ana", null, "pt-PT");

  @Mock private UserService userService;
  @Mock private OrganizationService organizationService;
  @Mock private AccountTokenRepository tokens;
  @Mock private EmailOutboxService emailOutbox;

  private final Clock clock = Clock.fixed(NOW, ZoneOffset.UTC);

  private InvitationService service(boolean emailEnabled) {
    var properties =
        new InvitationProperties(
            emailEnabled, Duration.ofHours(72), "https://site.test", "Default123!");
    return new InvitationService(
        userService, organizationService, tokens, emailOutbox, properties, clock);
  }

  private User invitedUser() {
    return User.invited("ana@example.com", "Ana", "pt-PT", null);
  }

  @Test
  void invitingSendsAnEmailWithA72HourLinkAndKeepsTheAccountInvited() {
    User user = invitedUser();
    when(userService.invite("ana@example.com", "Ana", "pt-PT", null)).thenReturn(user);

    service(true).invite(REQUEST);

    ArgumentCaptor<AccountToken> token = ArgumentCaptor.forClass(AccountToken.class);
    verify(tokens).save(token.capture());
    assertThat(token.getValue().getExpiresAt()).isEqualTo(NOW.plus(Duration.ofHours(72)));
    ArgumentCaptor<Map<String, String>> params = ArgumentCaptor.captor();
    verify(emailOutbox)
        .enqueue(eq("ana@example.com"), eq("invitation"), eq("pt-PT"), params.capture());
    String link = params.getValue().get("link");
    assertThat(link).startsWith("https://site.test/convite/");
    assertThat(params.getValue()).containsEntry("hours", "72");
    // Only the hash is stored, never the token in the link.
    String rawToken = link.substring(link.lastIndexOf('/') + 1);
    assertThat(token.getValue().getTokenHash()).isEqualTo(TokenHasher.sha256Hex(rawToken));
    assertThat(user.getStatus()).isEqualTo(UserStatus.INVITED);
  }

  @Test
  void withEmailDisabledTheAccountIsActivatedAtOnceAndNothingIsSent() {
    User user = invitedUser();
    when(userService.invite("ana@example.com", "Ana", "pt-PT", null)).thenReturn(user);

    service(false).invite(REQUEST);

    verify(userService).activate(user, "Default123!");
    verify(emailOutbox, never()).enqueue(any(), any(), any(), any());
    verify(tokens, never()).save(any());
  }

  @Test
  void resendingInvalidatesTheOldLinkAndSendsANewOne() {
    User user = invitedUser();
    when(userService.getById(user.getId())).thenReturn(user);

    service(true).resend(user.getId());

    verify(tokens).invalidateOpen(user.getId(), AccountTokenType.INVITE, NOW);
    verify(emailOutbox).enqueue(eq("ana@example.com"), eq("invitation"), any(), any());
  }

  @Test
  void resendingAnAccountThatIsNotInvitedIsRejected() {
    User user = invitedUser();
    user.activate("hash");
    when(userService.getById(user.getId())).thenReturn(user);

    assertThatThrownBy(() -> service(true).resend(user.getId()))
        .isInstanceOf(BusinessRuleException.class)
        .hasMessageContaining("not waiting");
  }

  @Test
  void acceptingAValidLinkSetsThePasswordAndUsesTheLink() {
    User user = invitedUser();
    AccountToken token =
        new AccountToken(
            user.getId(), AccountTokenType.INVITE, "hash", NOW.plus(Duration.ofHours(1)));
    when(tokens.findByTokenHashAndType(TokenHasher.sha256Hex("raw"), AccountTokenType.INVITE))
        .thenReturn(Optional.of(token));
    when(userService.getById(user.getId())).thenReturn(user);

    service(true).accept("raw", "NewPassword1!");

    verify(userService).activate(user, "NewPassword1!");
    assertThat(token.isUsable(NOW)).isFalse();
  }

  @Test
  void acceptingAnExpiredLinkFails() {
    AccountToken token =
        new AccountToken(
            invitedUser().getId(), AccountTokenType.INVITE, "hash", NOW.minusSeconds(1));
    when(tokens.findByTokenHashAndType(any(), any())).thenReturn(Optional.of(token));

    assertThatThrownBy(() -> service(true).accept("raw", "NewPassword1!"))
        .isInstanceOf(InvalidInvitationException.class);
    verify(userService, never()).activate(any(), any());
  }

  @Test
  void acceptingAnUnknownLinkFails() {
    when(tokens.findByTokenHashAndType(any(), any())).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service(true).accept("raw", "NewPassword1!"))
        .isInstanceOf(InvalidInvitationException.class);
  }

  @Test
  void acceptingALinkTwiceFails() {
    AccountToken token =
        new AccountToken(
            invitedUser().getId(), AccountTokenType.INVITE, "hash", NOW.plus(Duration.ofHours(1)));
    token.markUsed(NOW);
    when(tokens.findByTokenHashAndType(any(), any())).thenReturn(Optional.of(token));

    assertThatThrownBy(() -> service(true).accept("raw", "NewPassword1!"))
        .isInstanceOf(InvalidInvitationException.class);
  }
}
