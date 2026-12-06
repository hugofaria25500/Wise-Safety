package pt.wisesafety.user;

import java.time.Clock;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.user.dto.UserResponse;

/** User accounts: registration and lookup. Used by the auth feature. */
@Service
@Transactional(readOnly = true)
public class UserService {

  private final UserRepository repository;
  private final PasswordEncoder passwordEncoder;
  private final UserMapper mapper;
  private final Clock clock;

  public UserService(
      UserRepository repository, PasswordEncoder passwordEncoder, UserMapper mapper, Clock clock) {
    this.repository = repository;
    this.passwordEncoder = passwordEncoder;
    this.mapper = mapper;
    this.clock = clock;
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

  /**
   * Creates an INVITED account (no password yet). The email is stored trimmed and in lower case.
   */
  @Transactional
  public User invite(
      String email, String displayName, String language, @Nullable UUID organizationId) {
    String normalizedEmail = normalizeEmail(email);
    if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
      throw new EmailAlreadyUsedException();
    }
    return repository.save(
        User.invited(normalizedEmail, displayName.trim(), language, organizationId));
  }

  /** Chooses the password and makes the account ACTIVE. */
  @Transactional
  public void activate(User user, String rawPassword) {
    user.activate(passwordEncoder.encode(rawPassword));
  }

  /** Admin list: filters are optional and combine with AND. */
  public Page<User> list(
      @Nullable UserStatus status,
      @Nullable UUID organizationId,
      @Nullable String search,
      Pageable pageable) {
    Specification<User> spec = Specification.unrestricted();
    if (status != null) {
      spec = spec.and(UserSpecifications.hasStatus(status));
    }
    if (organizationId != null) {
      spec = spec.and(UserSpecifications.inOrganization(organizationId));
    }
    if (search != null && !search.isBlank()) {
      spec = spec.and(UserSpecifications.nameOrEmailContains(search.trim()));
    }
    return repository.findAll(spec, pageable);
  }

  /** Switches an account off. Its history is kept; it can no longer log in or refresh. */
  @Transactional
  public User disable(UUID id, UUID actingAdminId) {
    if (id.equals(actingAdminId)) {
      throw new BusinessRuleException(
          "user.cannotDeactivateSelf", "You can't deactivate your own account.");
    }
    User user = getById(id);
    user.disable();
    return user;
  }

  @Transactional
  public User reactivate(UUID id) {
    User user = getById(id);
    user.reactivate();
    return user;
  }

  @Transactional
  public void recordLogin(User user) {
    repository.updateLastLoginAt(user.getId(), clock.instant());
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
