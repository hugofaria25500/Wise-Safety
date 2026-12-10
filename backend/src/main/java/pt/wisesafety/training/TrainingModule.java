package pt.wisesafety.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;
import pt.wisesafety.shared.persistence.BaseEntity;

/**
 * A group of lessons on one topic, at a position in its course. Named TrainingModule to avoid
 * clashing with java.lang.Module.
 */
@Entity
@Table(name = "training_modules")
class TrainingModule extends BaseEntity {

  @Column(name = "course_id", nullable = false, updatable = false)
  private UUID courseId;

  @Column(nullable = false)
  private int position;

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 2000)
  private String description;

  protected TrainingModule() {
    // for JPA
  }

  TrainingModule(UUID courseId, int position, String title, String description) {
    this.courseId = courseId;
    this.position = position;
    update(title, description);
  }

  final void update(String title, String description) {
    this.title = title;
    this.description = description;
  }

  void moveTo(int position) {
    this.position = position;
  }

  UUID getCourseId() {
    return courseId;
  }

  int getPosition() {
    return position;
  }

  String getTitle() {
    return title;
  }

  String getDescription() {
    return description;
  }
}
