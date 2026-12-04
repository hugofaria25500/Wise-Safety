package com.example.app.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.app.shared.security.SecurityProperties;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

  private static final Instant NOW = Instant.parse("2026-01-01T10:00:00Z");
  private static final UUID USER = UUID.randomUUID();

  @Mock private RefreshTokenRepository repository;

  private RefreshTokenService service;

  @BeforeEach
  void setUp() {
    SecurityProperties properties =
        new SecurityProperties(
            new SecurityProperties.Jwt(
                "x".repeat(32), "test", Duration.ofMinutes(15), Duration.ofDays(7)),
            new SecurityProperties.Cors(List.of("http://localhost")),
            new SecurityProperties.RefreshCookie(true));
    service = new RefreshTokenService(repository, properties, Clock.fixed(NOW, ZoneOffset.UTC));
  }

  @Test
  void issueStoresOnlyTheHashOfTheToken() {
    String raw = service.issue(USER);

    ArgumentCaptor<RefreshToken> saved = ArgumentCaptor.forClass(RefreshToken.class);
    verify(repository).save(saved.capture());
    assertThat(raw).hasSizeGreaterThanOrEqualTo(43);
    assertThat(saved.getValue().getUserId()).isEqualTo(USER);
    assertThat(ReflectionTestUtils.getField(saved.getValue(), "tokenHash"))
        .isEqualTo(RefreshTokenService.hash(raw))
        .isNotEqualTo(raw);
  }

  @Test
  void rotateRevokesCurrentTokenAndIssuesNewOneInSameFamily() {
    UUID family = UUID.randomUUID();
    RefreshToken current = token(family, NOW.plusSeconds(60));
    when(repository.findByTokenHash(RefreshTokenService.hash("raw")))
        .thenReturn(Optional.of(current));

    RefreshTokenService.Rotation rotation = service.rotate("raw");

    assertThat(current.isRevoked()).isTrue();
    assertThat(rotation.userId()).isEqualTo(USER);
    ArgumentCaptor<RefreshToken> saved = ArgumentCaptor.forClass(RefreshToken.class);
    verify(repository).save(saved.capture());
    assertThat(saved.getValue().getFamilyId()).isEqualTo(family);
  }

  @Test
  void rotateOfAlreadyUsedTokenRevokesTheWholeFamily() {
    UUID family = UUID.randomUUID();
    RefreshToken used = token(family, NOW.plusSeconds(60));
    used.revoke(NOW.minusSeconds(5));
    when(repository.findByTokenHash(any())).thenReturn(Optional.of(used));

    assertThatThrownBy(() -> service.rotate("raw"))
        .isInstanceOf(InvalidRefreshTokenException.class);
    verify(repository).revokeFamily(family, NOW);
  }

  @Test
  void rotateOfExpiredTokenFails() {
    when(repository.findByTokenHash(any()))
        .thenReturn(Optional.of(token(UUID.randomUUID(), NOW.minusSeconds(1))));

    assertThatThrownBy(() -> service.rotate("raw"))
        .isInstanceOf(InvalidRefreshTokenException.class);
    verify(repository, never()).save(any());
  }

  @Test
  void rotateOfUnknownTokenFails() {
    when(repository.findByTokenHash(any())).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.rotate("raw"))
        .isInstanceOf(InvalidRefreshTokenException.class);
  }

  @Test
  void revokeOfUnknownTokenDoesNothing() {
    when(repository.findByTokenHash(any())).thenReturn(Optional.empty());

    service.revoke("raw");

    verify(repository, never()).revokeFamily(any(), any());
  }

  private static RefreshToken token(UUID family, Instant expiresAt) {
    return new RefreshToken(USER, "hash", family, expiresAt);
  }
}
