package pt.wisesafety.training.dto;

import java.util.List;
import java.util.UUID;
import pt.wisesafety.training.CategoryIcon;

/**
 * What a trainee can watch: published categories, their modules and the lessons that have a video,
 * plus the lessons this user has finished. Flat lists linked by id, so a shared module appears
 * once.
 */
public record TraineeCatalogResponse(
    List<TraineeCategory> categories,
    List<TraineeModule> modules,
    List<TraineeLesson> lessons,
    List<UUID> completedLessonIds) {

  public record TraineeCategory(
      UUID id, String title, String description, CategoryIcon icon, List<UUID> moduleIds) {}

  public record TraineeModule(UUID id, String title, String description, List<UUID> lessonIds) {}

  public record TraineeLesson(
      UUID id, UUID moduleId, String title, String description, int durationSeconds) {}
}
