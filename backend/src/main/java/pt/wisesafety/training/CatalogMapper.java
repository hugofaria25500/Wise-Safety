package pt.wisesafety.training;

import java.util.List;
import pt.wisesafety.training.dto.CourseResponse;
import pt.wisesafety.training.dto.CourseSummary;
import pt.wisesafety.training.dto.LessonResponse;
import pt.wisesafety.training.dto.ModuleResponse;

/** Entity → DTO mapping for the catalogue. Plain code: responses combine several entities. */
final class CatalogMapper {

  private CatalogMapper() {}

  static CourseResponse toResponse(Course course, List<ModuleResponse> modules) {
    return new CourseResponse(
        course.getId(),
        course.getTitle(),
        course.getDescription(),
        course.getIcon(),
        course.getStatus(),
        modules,
        course.getCreatedAt(),
        course.getUpdatedAt(),
        course.getVersion());
  }

  static CourseSummary toSummary(Course course, int moduleCount, List<Lesson> lessons) {
    int withoutVideo =
        (int) lessons.stream().filter(lesson -> lesson.getVideoKey() == null).count();
    return new CourseSummary(
        course.getId(),
        course.getTitle(),
        course.getDescription(),
        course.getIcon(),
        course.getStatus(),
        moduleCount,
        lessons.size(),
        withoutVideo,
        course.getCreatedAt(),
        course.getUpdatedAt());
  }

  static ModuleResponse toResponse(TrainingModule module, List<Lesson> lessons) {
    return new ModuleResponse(
        module.getId(),
        module.getCourseId(),
        module.getPosition(),
        module.getTitle(),
        module.getDescription(),
        lessons.stream().map(CatalogMapper::toResponse).toList(),
        module.getCreatedAt(),
        module.getUpdatedAt(),
        module.getVersion());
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
}
