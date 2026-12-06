package pt.wisesafety.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

  @Mock private UserRepository repository;
  @Mock private PasswordEncoder passwordEncoder;

  private UserService service;

  @BeforeEach
  void setUp() {
    service =
        new UserService(
            repository, passwordEncoder, new UserMapperImpl(), java.time.Clock.systemUTC());
  }

  @Test
  void registerNormalizesEmailAndHashesPassword() {
    when(passwordEncoder.encode("Password123!")).thenReturn("hashed");
    when(repository.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

    User user = service.register("  Ana@Example.COM ", "Password123!", " Ana ");

    assertThat(user.getEmail()).isEqualTo("ana@example.com");
    assertThat(user.getPasswordHash()).isEqualTo("hashed");
    assertThat(user.getDisplayName()).isEqualTo("Ana");
    assertThat(user.getRole()).isEqualTo(Role.USER);
  }

  @Test
  void registerRejectsExistingEmail() {
    when(repository.existsByEmailIgnoreCase("ana@example.com")).thenReturn(true);

    assertThatThrownBy(() -> service.register("ana@example.com", "Password123!", "Ana"))
        .isInstanceOf(EmailAlreadyUsedException.class);
    verify(repository, never()).save(any());
  }

  @Test
  void getByIdThrowsWhenMissing() {
    UUID id = UUID.randomUUID();
    when(repository.findById(id)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.getById(id)).isInstanceOf(UserNotFoundException.class);
  }
}
