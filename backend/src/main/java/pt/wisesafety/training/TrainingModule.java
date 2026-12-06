package pt.wisesafety.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import pt.wisesafety.shared.persistence.BaseEntity;

/**
 * A group of lessons on one topic. Named TrainingModule to avoid clashing with java.lang.Module.
 */
@Entity
@Table(name = "training_modules")
class TrainingModule extends BaseEntity {

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 2000)
  private String description;

  protected TrainingModule() {
    // for JPA
  }

  TrainingModule(String title, String description) {
    update(title, description);
  }

  final void update(String title, String description) {
    this.title = title;
    this.description = description;
  }

  String getTitle() {
    return title;
  }

  String getDescription() {
    return description;
  }
}
