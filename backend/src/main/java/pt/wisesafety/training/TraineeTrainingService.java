package pt.wisesafety.training;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.training.dto.PlaybackResponse;
import pt.wisesafety.training.dto.TraineeCatalogResponse;
import pt.wisesafety.training.dto.TraineeCatalogResponse.TraineeCourse;
import pt.wisesafety.training.dto.TraineeCatalogResponse.TraineeLesson;
import pt.wisesafety.training.dto.TraineeCatalogResponse.TraineeModule;

/**
 * What trainees see. A lesson is visible when it has a video and its course is published;
 * everything else is "not found", so drafts never leak. Until access per organization exists (see
 * the spec) every trainee sees every published course.
 */
@Service
@Transactional(readOnly = true)
class TraineeTrainingService {

  private final CourseRepository courses;
  private final TrainingModuleRepository modules;
  private final LessonRepository lessons;
  private final LessonCompletions completions;
  private final VideoStorage storage;
  private final TrainingProperties properties;
  private final Clock clock;

  TraineeTrainingService(
      CourseRepository courses,
      TrainingModuleRepository modules,
      LessonRepository lessons,
      LessonCompletions completions,
      VideoStorage storage,
      TrainingProperties properties,
      Clock clock) {
    this.courses = courses;
    this.modules = modules;
    this.lessons = lessons;
    this.completions = completions;
    this.storage = storage;
    this.properties = properties;
    this.clock = clock;
  }

  public TraineeCatalogResponse catalog(UUID userId) {
    var published =
        courses.findAll(CatalogSpecifications.hasStatus(CourseStatus.PUBLISHED), Sort.by("title"));
    var courseIds = published.stream().map(Course::getId).toList();
    var courseModules =
        courseIds.isEmpty()
            ? List.<TrainingModule>of()
            : modules.findByCourseIdInOrderByPositionAscCreatedAtAsc(courseIds);
    var moduleIds = courseModules.stream().map(TrainingModule::getId).toList();
    var watchable =
        moduleIds.isEmpty()
            ? List.<Lesson>of()
            : lessons.findByModuleIdInOrderByPositionAscCreatedAtAsc(moduleIds).stream()
                .filter(lesson -> lesson.getVideoKey() != null)
                .toList();
    Map<UUID, List<Lesson>> lessonsByModule =
        watchable.stream().collect(Collectors.groupingBy(Lesson::getModuleId));

    // A module with nothing to watch is hidden, so trainees never open an empty one.
    var visibleModules =
        courseModules.stream()
            .filter(module -> lessonsByModule.containsKey(module.getId()))
            .map(module ->
                new TraineeModule(
                    module.getId(),
                    module.getCourseId(),
                    module.getTitle(),
                    module.getDescription(),
                    lessonsByModule.get(module.getId()).stream().map(Lesson::getId).toList()))
            .toList();
    // Modules come in order, so each course's list keeps the order too.
    Map<UUID, List<UUID>> visibleModuleIdsByCourse =
        visibleModules.stream()
            .collect(
                Collectors.groupingBy(
                    TraineeModule::courseId,
                    Collectors.mapping(TraineeModule::id, Collectors.toList())));
    var visibleCourses =
        published.stream()
            .map(course ->
                new TraineeCourse(
                    course.getId(),
                    course.getTitle(),
                    course.getDescription(),
                    course.getIcon(),
                    visibleModuleIdsByCourse.getOrDefault(course.getId(), List.of())))
            // A course with nothing to watch yet is hidden, like an empty module.
            .filter(course -> !course.moduleIds().isEmpty())
            .toList();
    var visibleLessons =
        watchable.stream()
            .map(lesson ->
                new TraineeLesson(
                    lesson.getId(),
                    lesson.getModuleId(),
                    lesson.getTitle(),
                    lesson.getDescription(),
                    lesson.getDurationSeconds() == null ? 0 : lesson.getDurationSeconds()))
            .toList();
    return new TraineeCatalogResponse(
        visibleCourses, visibleModules, visibleLessons, completions.lessonIdsOf(userId));
  }

  /** A short-lived link to stream the lesson's video from. */
  public PlaybackResponse playback(UUID lessonId) {
    var lesson = findWatchable(lessonId);
    var ttl = properties.video().playbackTtl();
    String key = Objects.requireNonNull(lesson.getVideoKey()); // findWatchable checked it
    return new PlaybackResponse(storage.presignPlayback(key, ttl), Instant.now(clock).plus(ttl));
  }

  @Transactional
  public void complete(UUID userId, UUID lessonId) {
    findWatchable(lessonId);
    completions.mark(userId, lessonId);
  }

  private Lesson findWatchable(UUID lessonId) {
    var lesson = lessons.findById(lessonId).orElseThrow(LessonNotFoundException::new);
    if (lesson.getVideoKey() == null || !courses.existsPublishedWithModule(lesson.getModuleId())) {
      throw new LessonNotFoundException();
    }
    return lesson;
  }
}
