package pt.wisesafety.training.dto;

import java.util.List;
import java.util.UUID;
import pt.wisesafety.training.CourseIcon;

/**
 * What a trainee can watch: published courses, their modules and the lessons that have a video,
 * plus the lessons this user has finished. Flat lists linked by id.
 */
public record TraineeCatalogResponse(
    List<TraineeCourse> courses,
    List<TraineeModule> modules,
    List<TraineeLesson> lessons,
    List<UUID> completedLessonIds) {

  /**
   * @param moduleIds the visible modules, in order
   */
  public record TraineeCourse(
      UUID id, String title, String description, CourseIcon icon, List<UUID> moduleIds) {}

  /**
   * @param lessonIds the visible lessons, in order
   */
  public record TraineeModule(
      UUID id, UUID courseId, String title, String description, List<UUID> lessonIds) {}

  public record TraineeLesson(
      UUID id, UUID moduleId, String title, String description, int durationSeconds) {}
}
