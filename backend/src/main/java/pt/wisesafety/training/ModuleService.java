package pt.wisesafety.training;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.training.dto.CreateModuleRequest;
import pt.wisesafety.training.dto.ModuleOrderRequest;
import pt.wisesafety.training.dto.ModuleResponse;
import pt.wisesafety.training.dto.UpdateModuleRequest;

/** Admin rules for modules: create, edit, delete and order them inside their course. */
@Service
@Transactional(readOnly = true)
class ModuleService {

  private final TrainingModuleRepository repository;
  private final CourseRepository courses;
  private final LessonRepository lessons;
  private final VideoStorage storage;

  ModuleService(
      TrainingModuleRepository repository,
      CourseRepository courses,
      LessonRepository lessons,
      VideoStorage storage) {
    this.repository = repository;
    this.courses = courses;
    this.lessons = lessons;
    this.storage = storage;
  }

  /** Adds the module at the end of its course. */
  @Transactional
  public ModuleResponse create(UUID courseId, CreateModuleRequest request) {
    if (!courses.existsById(courseId)) {
      throw new CourseNotFoundException();
    }
    int position = repository.countByCourseId(courseId);
    TrainingModule module =
        repository.saveAndFlush(
            new TrainingModule(
                courseId, position, request.title().trim(), request.description().trim()));
    return CatalogMapper.toResponse(module, List.of());
  }

  @Transactional
  public ModuleResponse update(UUID id, UpdateModuleRequest request) {
    TrainingModule module = find(id);
    if (!module.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(TrainingModule.class, id);
    }
    module.update(request.title().trim(), request.description().trim());
    return CatalogMapper.toResponse(
        repository.saveAndFlush(module), lessons.findByModuleIdOrderByPositionAscCreatedAtAsc(id));
  }

  /** Deletes the module with its lessons and their videos, and closes the gap in the course. */
  @Transactional
  public void delete(UUID id) {
    TrainingModule module = find(id);
    List<String> videoKeys =
        LessonService.videoKeys(lessons.findByModuleIdOrderByPositionAscCreatedAtAsc(id));
    repository.delete(module);
    repository.flush();
    storage.deleteAfterCommit(videoKeys);
    renumber(repository.findByCourseIdOrderByPositionAscCreatedAtAsc(module.getCourseId()));
  }

  /** The new order must list every module of the course exactly once. */
  @Transactional
  public List<ModuleResponse> reorder(UUID courseId, ModuleOrderRequest request) {
    Course course = courses.findForReorder(courseId).orElseThrow(CourseNotFoundException::new);
    // Reordering is a change to the course: two admins reordering at once get a conflict.
    if (!course.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(Course.class, courseId);
    }
    List<TrainingModule> current =
        repository.findByCourseIdOrderByPositionAscCreatedAtAsc(courseId);
    List<UUID> ids = request.moduleIds();
    if (new HashSet<>(ids).size() != ids.size()
        || !new HashSet<>(ids)
            .equals(current.stream().map(TrainingModule::getId).collect(Collectors.toSet()))) {
      throw new BusinessRuleException(
          "course.invalidModuleOrder", "The order must list every module of the course once.");
    }
    Map<UUID, TrainingModule> byId =
        current.stream().collect(Collectors.toMap(TrainingModule::getId, Function.identity()));
    renumber(ids.stream().map(byId::get).toList());
    Map<UUID, List<Lesson>> lessonsByModule =
        lessons.findByModuleIdInOrderByPositionAscCreatedAtAsc(ids).stream()
            .collect(Collectors.groupingBy(Lesson::getModuleId));
    return repository.findByCourseIdOrderByPositionAscCreatedAtAsc(courseId).stream()
        .map(module ->
            CatalogMapper.toResponse(
                module, lessonsByModule.getOrDefault(module.getId(), List.of())))
        .toList();
  }

  private void renumber(List<TrainingModule> inOrder) {
    for (int index = 0; index < inOrder.size(); index++) {
      inOrder.get(index).moveTo(index);
    }
    repository.saveAll(inOrder);
  }

  private TrainingModule find(UUID id) {
    return repository.findById(id).orElseThrow(ModuleNotFoundException::new);
  }
}
