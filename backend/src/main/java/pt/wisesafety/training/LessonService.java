package pt.wisesafety.training;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.training.dto.CreateLessonRequest;
import pt.wisesafety.training.dto.LessonOrderRequest;
import pt.wisesafety.training.dto.LessonResponse;
import pt.wisesafety.training.dto.UpdateLessonRequest;

/** Admin rules for lessons: create, edit, delete and order them inside their module. */
@Service
@Transactional(readOnly = true)
class LessonService {

  private final LessonRepository repository;
  private final TrainingModuleRepository modules;
  private final VideoStorage storage;

  LessonService(
      LessonRepository repository, TrainingModuleRepository modules, VideoStorage storage) {
    this.repository = repository;
    this.modules = modules;
    this.storage = storage;
  }

  @Transactional
  public LessonResponse create(UUID moduleId, CreateLessonRequest request) {
    requireModule(moduleId);
    int position = repository.countByModuleId(moduleId);
    Lesson lesson =
        new Lesson(moduleId, position, request.title().trim(), request.description().trim());
    return CatalogMapper.toResponse(repository.saveAndFlush(lesson));
  }

  @Transactional
  public LessonResponse update(UUID id, UpdateLessonRequest request) {
    Lesson lesson = find(id);
    if (!lesson.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(Lesson.class, id);
    }
    lesson.update(request.title().trim(), request.description().trim());
    return CatalogMapper.toResponse(repository.saveAndFlush(lesson));
  }

  /** Deletes the lesson and closes the gap it leaves in the module's order. */
  @Transactional
  public void delete(UUID id) {
    Lesson lesson = find(id);
    repository.delete(lesson);
    repository.flush();
    storage.deleteAfterCommit(videoKeys(List.of(lesson)));
    renumber(repository.findByModuleIdOrderByPositionAscCreatedAtAsc(lesson.getModuleId()));
  }

  /** The new order must list every lesson of the module exactly once. */
  @Transactional
  public List<LessonResponse> reorder(UUID moduleId, LessonOrderRequest request) {
    TrainingModule module =
        modules.findForReorder(moduleId).orElseThrow(ModuleNotFoundException::new);
    // Reordering is a change to the module: two admins reordering at once get a conflict.
    if (!module.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(TrainingModule.class, moduleId);
    }
    List<Lesson> current = repository.findByModuleIdOrderByPositionAscCreatedAtAsc(moduleId);
    List<UUID> ids = request.lessonIds();
    if (new HashSet<>(ids).size() != ids.size()
        || !new HashSet<>(ids)
            .equals(current.stream().map(Lesson::getId).collect(Collectors.toSet()))) {
      throw new BusinessRuleException(
          "module.invalidLessonOrder", "The order must list every lesson of the module once.");
    }
    Map<UUID, Lesson> byId =
        current.stream().collect(Collectors.toMap(Lesson::getId, Function.identity()));
    renumber(ids.stream().map(byId::get).toList());
    return repository.findByModuleIdOrderByPositionAscCreatedAtAsc(moduleId).stream()
        .map(CatalogMapper::toResponse)
        .toList();
  }

  static List<String> videoKeys(List<Lesson> lessons) {
    return lessons.stream().map(Lesson::getVideoKey).filter(Objects::nonNull).toList();
  }

  private void renumber(List<Lesson> inOrder) {
    for (int index = 0; index < inOrder.size(); index++) {
      inOrder.get(index).moveTo(index);
    }
    repository.saveAll(inOrder);
  }

  private void requireModule(UUID moduleId) {
    if (!modules.existsById(moduleId)) {
      throw new ModuleNotFoundException();
    }
  }

  private Lesson find(UUID id) {
    return repository.findById(id).orElseThrow(LessonNotFoundException::new);
  }
}
