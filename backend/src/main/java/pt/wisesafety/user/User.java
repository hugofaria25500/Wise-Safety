package pt.wisesafety.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.shared.persistence.BaseEntity;

/** An account that can log in once it is ACTIVE. */
@Entity
@Table(name = "users")
public class User extends BaseEntity {

  @Column(nullable = false, length = 254)
  private String email;

  /** Null while the account is INVITED. */
  @Column(name = "password_hash", length = 100)
  private @Nullable String passwordHash;

  @Column(name = "display_name", nullable = false, length = 100)
  private String displayName;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private Role role;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private UserStatus status;

  /** Language of the emails sent to the user: {@code pt-PT} or {@code en}. */
  @Column(nullable = false, length = 5)
  private String language;

  /** The organization (company, university) the user belongs to, if any. */
  @Column(name = "organization_id")
  private @Nullable UUID organizationId;

  @Column(name = "last_login_at")
  private @Nullable Instant lastLoginAt;

  protected User() {
    // for JPA
  }

  /** An ACTIVE account with a password. */
  public User(String email, String passwordHash, String displayName, Role role) {
    this.email = email;
    this.passwordHash = passwordHash;
    this.displayName = displayName;
    this.role = role;
    this.status = UserStatus.ACTIVE;
    this.language = "pt-PT";
  }

  /** A USER account waiting for its invitation to be accepted. */
  public static User invited(
      String email, String displayName, String language, @Nullable UUID organizationId) {
    User user = new User(email, "", displayName, Role.USER);
    user.passwordHash = null;
    user.status = UserStatus.INVITED;
    user.language = language;
    user.organizationId = organizationId;
    return user;
  }

  /** Sets the password and makes the account ACTIVE (invitation accepted, or no email step). */
  public void activate(String newPasswordHash) {
    this.passwordHash = newPasswordHash;
    this.status = UserStatus.ACTIVE;
  }

  public void disable() {
    this.status = UserStatus.DISABLED;
  }

  /** Back to ACTIVE, or to INVITED if the person never chose a password. */
  public void reactivate() {
    this.status = passwordHash == null ? UserStatus.INVITED : UserStatus.ACTIVE;
  }

  public void recordLogin(Instant at) {
    this.lastLoginAt = at;
  }

  public String getEmail() {
    return email;
  }

  public @Nullable String getPasswordHash() {
    return passwordHash;
  }

  public String getDisplayName() {
    return displayName;
  }

  public Role getRole() {
    return role;
  }

  public UserStatus getStatus() {
    return status;
  }

  public String getLanguage() {
    return language;
  }

  public @Nullable UUID getOrganizationId() {
    return organizationId;
  }

  public @Nullable Instant getLastLoginAt() {
    return lastLoginAt;
  }
}
