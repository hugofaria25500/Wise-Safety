package pt.wisesafety.user;

import java.util.Locale;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

/** Reusable query filters for the admin user list. Combine them with {@code and(...)}. */
final class UserSpecifications {

  private UserSpecifications() {}

  static Specification<User> hasStatus(UserStatus status) {
    return (root, query, cb) -> cb.equal(root.get("status"), status);
  }

  static Specification<User> inOrganization(UUID organizationId) {
    return (root, query, cb) -> cb.equal(root.get("organizationId"), organizationId);
  }

  /** Case-insensitive "contains" on name or email. LIKE wildcards in the input are escaped. */
  static Specification<User> nameOrEmailContains(String text) {
    String escaped =
        text.toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    String pattern = "%" + escaped + "%";
    return (root, query, cb) ->
        cb.or(
            cb.like(cb.lower(root.get("displayName")), pattern, '\\'),
            cb.like(cb.lower(root.get("email")), pattern, '\\'));
  }
}
