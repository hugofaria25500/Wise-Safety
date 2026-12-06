package pt.wisesafety.training;

import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

/** Reusable list filters for the catalogue. */
final class CatalogSpecifications {

  private CatalogSpecifications() {}

  static Specification<Category> hasStatus(CategoryStatus status) {
    return (root, query, cb) -> cb.equal(root.get("status"), status);
  }

  /** Case-insensitive "contains" on the title. LIKE wildcards in the input are escaped. */
  static <T> Specification<T> titleContains(String text) {
    String escaped =
        text.toLowerCase(Locale.ROOT).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    String pattern = "%" + escaped + "%";
    return (root, query, cb) -> cb.like(cb.lower(root.get("title")), pattern, '\\');
  }
}
