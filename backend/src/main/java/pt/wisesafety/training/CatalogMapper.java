package pt.wisesafety.training;

import java.util.List;
import java.util.UUID;
import pt.wisesafety.training.dto.CategoryResponse;
import pt.wisesafety.training.dto.LessonResponse;
import pt.wisesafety.training.dto.ModuleResponse;

/** Entity → DTO mapping for the catalogue. Plain code: responses combine several entities. */
final class CatalogMapper {

  private CatalogMapper() {}

  static CategoryResponse toResponse(Category category) {
    return new CategoryResponse(
        category.getId(),
        category.getTitle(),
        category.getDescription(),
        category.getIcon(),
        category.getStatus(),
        category.getModuleIds(),
        category.getCreatedAt(),
        category.getUpdatedAt(),
        category.getVersion());
  }

  static LessonResponse toResponse(Lesson lesson) {
    return new LessonResponse(
        lesson.getId(),
        lesson.getModuleId(),
        lesson.getPosition(),
        lesson.getTitle(),
        lesson.getDescription(),
        lesson.getDurationSeconds(),
        lesson.getVideoSizeBytes(),
        lesson.getCreatedAt(),
        lesson.getUpdatedAt(),
        lesson.getVersion());
  }

  static ModuleResponse toResponse(
      TrainingModule module, List<Lesson> lessons, List<UUID> categoryIds) {
    return new ModuleResponse(
        module.getId(),
        module.getTitle(),
        module.getDescription(),
        lessons.stream().map(CatalogMapper::toResponse).toList(),
        categoryIds,
        module.getCreatedAt(),
        module.getUpdatedAt(),
        module.getVersion());
  }
}
