package pt.wisesafety.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import pt.wisesafety.shared.persistence.BaseEntity;

/** A training course. Its modules belong to it (see {@link TrainingModule#getCourseId()}). */
@Entity
@Table(name = "training_courses")
class Course extends BaseEntity {

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 2000)
  private String description;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private CourseIcon icon;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private CourseStatus status;

  protected Course() {
    // for JPA
  }

  Course(String title, String description, CourseIcon icon, CourseStatus status) {
    update(title, description, icon, status);
  }

  final void update(String title, String description, CourseIcon icon, CourseStatus status) {
    this.title = title;
    this.description = description;
    this.icon = icon;
    this.status = status;
  }

  String getTitle() {
    return title;
  }

  String getDescription() {
    return description;
  }

  CourseIcon getIcon() {
    return icon;
  }

  CourseStatus getStatus() {
    return status;
  }
}
