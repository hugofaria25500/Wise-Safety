package pt.wisesafety.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.shared.persistence.BaseEntity;

/** An account that can log in. */
@Entity
@Table(name = "users")
public class User extends BaseEntity {

  @Column(nullable = false, length = 254)
  private String email;

  @Column(name = "password_hash", nullable = false, length = 100)
  private String passwordHash;

  @Column(name = "display_name", nullable = false, length = 100)
  private String displayName;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private Role role;

  /** The organization (company, university) the user belongs to, if any. */
  @Column(name = "organization_id")
  private @Nullable UUID organizationId;

  protected User() {
    // for JPA
  }

  public User(String email, String passwordHash, String displayName, Role role) {
    this.email = email;
    this.passwordHash = passwordHash;
    this.displayName = displayName;
    this.role = role;
  }

  public String getEmail() {
    return email;
  }

  public String getPasswordHash() {
    return passwordHash;
  }

  public String getDisplayName() {
    return displayName;
  }

  public Role getRole() {
    return role;
  }

  public @Nullable UUID getOrganizationId() {
    return organizationId;
  }
}
