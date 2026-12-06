package pt.wisesafety.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import pt.wisesafety.account.InvitationService;
import pt.wisesafety.auth.dto.LoginRequest;
import pt.wisesafety.shared.security.AccessTokenService;
import pt.wisesafety.shared.security.AccessTokenService.AccessToken;
import pt.wisesafety.user.Role;
import pt.wisesafety.user.User;
import pt.wisesafety.user.UserMapperImpl;
import pt.wisesafety.user.UserService;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

  @Mock private UserService userService;
  @Mock private PasswordEncoder passwordEncoder;
  @Mock private AccessTokenService accessTokenService;
  @Mock private RefreshTokenService refreshTokenService;
  @Mock private InvitationService invitationService;

  private AuthService service;

  @BeforeEach
  void setUp() {
    when(passwordEncoder.encode(anyString())).thenReturn("dummy-hash");
    service =
        new AuthService(
            userService,
            new UserMapperImpl(),
            passwordEncoder,
            accessTokenService,
            refreshTokenService,
            invitationService);
  }

  @Test
  void loginWithUnknownEmailStillChecksAPasswordToKeepTimingEqual() {
    when(userService.findByEmail("ghost@example.com")).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.login(new LoginRequest("ghost@example.com", "secret123")))
        .isInstanceOf(InvalidCredentialsException.class);
    verify(passwordEncoder).matches("secret123", "dummy-hash");
    verify(refreshTokenService, never()).issue(any());
  }

  @Test
  void loginWithWrongPasswordFails() {
    User user = new User("ana@example.com", "real-hash", "Ana", Role.USER);
    when(userService.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
    when(passwordEncoder.matches("wrong", "real-hash")).thenReturn(false);

    assertThatThrownBy(() -> service.login(new LoginRequest("ana@example.com", "wrong")))
        .isInstanceOf(InvalidCredentialsException.class);
  }

  @Test
  void loginWithValidCredentialsReturnsTokens() {
    User user = new User("ana@example.com", "real-hash", "Ana", Role.USER);
    when(userService.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
    when(passwordEncoder.matches("right", "real-hash")).thenReturn(true);
    when(refreshTokenService.issue(user.getId())).thenReturn("refresh");
    when(accessTokenService.issue(eq(user.getId()), any())).thenReturn(new AccessToken("jwt", 900));

    AuthService.AuthResult result = service.login(new LoginRequest("ana@example.com", "right"));

    assertThat(result.refreshToken()).isEqualTo("refresh");
    assertThat(result.response().accessToken()).isEqualTo("jwt");
    assertThat(result.response().expiresIn()).isEqualTo(900);
    assertThat(result.response().user().email()).isEqualTo("ana@example.com");
  }
}
