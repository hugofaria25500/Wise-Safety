package com.example.app.project;

import java.util.Locale;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

/** Reusable query filters for the project list. Combine them with {@code and(...)}. */
final class ProjectSpecifications {

  private ProjectSpecifications() {}

  static Specification<Project> ownedBy(UUID ownerId) {
    return (root, query, cb) -> cb.equal(root.get("ownerId"), ownerId);
  }

  static Specification<Project> hasStatus(ProjectStatus status) {
    return (root, query, cb) -> cb.equal(root.get("status"), status);
  }

  /** Case-insensitive "contains" on the name. LIKE wildcards in the input are escaped. */
  static Specification<Project> nameContains(String text) {
    String escaped =
        text.toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    return (root, query, cb) -> cb.like(cb.lower(root.get("name")), "%" + escaped + "%", '\\');
  }
}
