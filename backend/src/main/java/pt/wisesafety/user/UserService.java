package pt.wisesafety.user;

import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.user.dto.UserResponse;

/** User accounts: registration and lookup. Used by the auth feature. */
@Service
@Transactional(readOnly = true)
public class UserService {

  private final UserRepository repository;
  private final PasswordEncoder passwordEncoder;
  private final UserMapper mapper;

  public UserService(
      UserRepository repository, PasswordEncoder passwordEncoder, UserMapper mapper) {
    this.repository = repository;
    this.passwordEncoder = passwordEncoder;
    this.mapper = mapper;
  }

  /** Creates a USER account. The email is stored trimmed and in lower case. */
  @Transactional
  public User register(String email, String rawPassword, String displayName) {
    return register(email, rawPassword, displayName, Role.USER);
  }

  /** Creates an account with the given role. The email is stored trimmed and in lower case. */
  @Transactional
  public User register(String email, String rawPassword, String displayName, Role role) {
    String normalizedEmail = normalizeEmail(email);
    if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
      throw new EmailAlreadyUsedException();
    }
    User user =
        new User(normalizedEmail, passwordEncoder.encode(rawPassword), displayName.trim(), role);
    return repository.save(user);
  }

  /** Whether any user belongs to the organization (it can't be deleted then). */
  public boolean existsInOrganization(UUID organizationId) {
    return repository.existsByOrganizationId(organizationId);
  }

  public Optional<User> findByEmail(String email) {
    return repository.findByEmailIgnoreCase(normalizeEmail(email));
  }

  public User getById(UUID id) {
    return repository.findById(id).orElseThrow(UserNotFoundException::new);
  }

  public UserResponse getProfile(UUID id) {
    return mapper.toResponse(getById(id));
  }

  private static String normalizeEmail(String email) {
    return email.trim().toLowerCase(Locale.ROOT);
  }
}
