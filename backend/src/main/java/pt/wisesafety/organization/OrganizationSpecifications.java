package pt.wisesafety.organization;

import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

/** Reusable query filters for the organization list. Combine them with {@code and(...)}. */
final class OrganizationSpecifications {

  private OrganizationSpecifications() {}

  static Specification<Organization> hasType(OrganizationType type) {
    return (root, query, cb) -> cb.equal(root.get("type"), type);
  }

  /** Case-insensitive "contains" on the name. LIKE wildcards in the input are escaped. */
  static Specification<Organization> nameContains(String text) {
    String escaped =
        text.toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    return (root, query, cb) -> cb.like(cb.lower(root.get("name")), "%" + escaped + "%", '\\');
  }
}
