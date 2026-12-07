package pt.wisesafety.training;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.training.dto.PlaybackResponse;
import pt.wisesafety.training.dto.TraineeCatalogResponse;
import pt.wisesafety.training.dto.TraineeCatalogResponse.TraineeCategory;
import pt.wisesafety.training.dto.TraineeCatalogResponse.TraineeLesson;
import pt.wisesafety.training.dto.TraineeCatalogResponse.TraineeModule;

/**
 * What trainees see. A lesson is visible when it has a video and its module is in a published
 * category; everything else is "not found", so drafts never leak. Until enrollment exists (see the
 * spec) every signed-in user sees every published category.
 */
@Service
@Transactional(readOnly = true)
class TraineeTrainingService {

  private final CategoryRepository categories;
  private final TrainingModuleRepository modules;
  private final LessonRepository lessons;
  private final LessonCompletions completions;
  private final VideoStorage storage;
  private final TrainingProperties properties;
  private final Clock clock;

  TraineeTrainingService(
      CategoryRepository categories,
      TrainingModuleRepository modules,
      LessonRepository lessons,
      LessonCompletions completions,
      VideoStorage storage,
      TrainingProperties properties,
      Clock clock) {
    this.categories = categories;
    this.modules = modules;
    this.lessons = lessons;
    this.completions = completions;
    this.storage = storage;
    this.properties = properties;
    this.clock = clock;
  }

  public TraineeCatalogResponse catalog(UUID userId) {
    var published =
        categories.findAll(
            CatalogSpecifications.hasStatus(CategoryStatus.PUBLISHED), Sort.by("title"));
    var moduleIds =
        published.stream()
            .flatMap(category -> category.getModuleIds().stream())
            .distinct()
            .toList();
    var watchable =
        lessons.findByModuleIdInOrderByPositionAscCreatedAtAsc(moduleIds).stream()
            .filter(lesson -> lesson.getVideoKey() != null)
            .toList();
    Map<UUID, List<Lesson>> lessonsByModule =
        watchable.stream().collect(Collectors.groupingBy(Lesson::getModuleId));

    // A module with nothing to watch is hidden, so trainees never open an empty one.
    var visibleModules =
        modules.findAllById(lessonsByModule.keySet()).stream()
            .map(module ->
                new TraineeModule(
                    module.getId(),
                    module.getTitle(),
                    module.getDescription(),
                    lessonsByModule.get(module.getId()).stream().map(Lesson::getId).toList()))
            .toList();
    Set<UUID> visibleModuleIds =
        visibleModules.stream().map(TraineeModule::id).collect(Collectors.toSet());
    var visibleCategories =
        published.stream()
            .map(category ->
                new TraineeCategory(
                    category.getId(),
                    category.getTitle(),
                    category.getDescription(),
                    category.getIcon(),
                    category.getModuleIds().stream().filter(visibleModuleIds::contains).toList()))
            // A category with nothing to watch yet is hidden, like an empty module.
            .filter(category -> !category.moduleIds().isEmpty())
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
        visibleCategories, visibleModules, visibleLessons, completions.lessonIdsOf(userId));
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
    if (lesson.getVideoKey() == null
        || !categories.existsPublishedWithModule(lesson.getModuleId())) {
      throw new LessonNotFoundException();
    }
    return lesson;
  }
}
