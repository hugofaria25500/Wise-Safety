package pt.wisesafety.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.shared.persistence.BaseEntity;

/** One video lesson of a module. The video itself is attached in a later feature. */
@Entity
@Table(name = "training_lessons")
class Lesson extends BaseEntity {

  @Column(name = "module_id", nullable = false, updatable = false)
  private UUID moduleId;

  @Column(nullable = false)
  private int position;

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 2000)
  private String description;

  @Column(name = "duration_seconds")
  private @Nullable Integer durationSeconds;

  protected Lesson() {
    // for JPA
  }

  Lesson(UUID moduleId, int position, String title, String description) {
    this.moduleId = moduleId;
    this.position = position;
    update(title, description);
  }

  final void update(String title, String description) {
    this.title = title;
    this.description = description;
  }

  void moveTo(int newPosition) {
    this.position = newPosition;
  }

  UUID getModuleId() {
    return moduleId;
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

  @Nullable Integer getDurationSeconds() {
    return durationSeconds;
  }
}
