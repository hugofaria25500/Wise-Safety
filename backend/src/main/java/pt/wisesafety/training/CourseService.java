package pt.wisesafety.training;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.training.dto.CourseResponse;
import pt.wisesafety.training.dto.CourseSummary;
import pt.wisesafety.training.dto.CreateCourseRequest;
import pt.wisesafety.training.dto.UpdateCourseRequest;

/** Admin rules for courses. Only admins reach this service (the {@code /admin} API). */
@Service
@Transactional(readOnly = true)
class CourseService {

  private final CourseRepository repository;
  private final TrainingModuleRepository modules;
  private final LessonRepository lessons;
  private final VideoStorage storage;

  CourseService(
      CourseRepository repository,
      TrainingModuleRepository modules,
      LessonRepository lessons,
      VideoStorage storage) {
    this.repository = repository;
    this.modules = modules;
    this.lessons = lessons;
    this.storage = storage;
  }

  public PageResponse<CourseSummary> list(
      @Nullable CourseStatus status, @Nullable String search, Pageable pageable) {
    Specification<Course> spec = Specification.unrestricted();
    if (status != null) {
      spec = spec.and(CatalogSpecifications.hasStatus(status));
    }
    if (search != null && !search.isBlank()) {
      spec = spec.and(CatalogSpecifications.titleContains(search.trim()));
    }
    Page<Course> page = repository.findAll(spec, pageable);
    // Two queries for the whole page, instead of two per course.
    List<UUID> courseIds = page.getContent().stream().map(Course::getId).toList();
    Map<UUID, List<TrainingModule>> modulesByCourse =
        modulesOf(courseIds).stream().collect(Collectors.groupingBy(TrainingModule::getCourseId));
    Map<UUID, List<Lesson>> lessonsByModule =
        lessonsOf(
            modulesByCourse.values().stream()
                .flatMap(List::stream)
                .map(TrainingModule::getId)
                .toList());
    return PageResponse.from(
        page,
        course -> {
          List<TrainingModule> courseModules =
              modulesByCourse.getOrDefault(course.getId(), List.of());
          List<Lesson> courseLessons =
              courseModules.stream()
                  .flatMap(
                      module -> lessonsByModule.getOrDefault(module.getId(), List.of()).stream())
                  .toList();
          return CatalogMapper.toSummary(course, courseModules.size(), courseLessons);
        });
  }

  public CourseResponse get(UUID id) {
    return respond(find(id));
  }

  @Transactional
  public CourseResponse create(CreateCourseRequest request) {
    Course course =
        new Course(
            request.title().trim(), request.description().trim(), request.icon(), request.status());
    return respond(repository.saveAndFlush(course));
  }

  @Transactional
  public CourseResponse update(UUID id, UpdateCourseRequest request) {
    Course course = find(id);
    if (!course.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(Course.class, id);
    }
    course.update(
        request.title().trim(), request.description().trim(), request.icon(), request.status());
    return respond(repository.saveAndFlush(course));
  }

  /** Deletes the course; the database deletes its modules and lessons with it. */
  @Transactional
  public void delete(UUID id) {
    Course course = find(id);
    List<UUID> moduleIds = modulesOf(List.of(id)).stream().map(TrainingModule::getId).toList();
    List<String> videoKeys =
        LessonService.videoKeys(
            lessonsOf(moduleIds).values().stream().flatMap(List::stream).toList());
    repository.delete(course);
    repository.flush();
    storage.deleteAfterCommit(videoKeys);
  }

  private CourseResponse respond(Course course) {
    List<TrainingModule> courseModules = modulesOf(List.of(course.getId()));
    Map<UUID, List<Lesson>> lessonsByModule =
        lessonsOf(courseModules.stream().map(TrainingModule::getId).toList());
    return CatalogMapper.toResponse(
        course,
        courseModules.stream()
            .map(module ->
                CatalogMapper.toResponse(
                    module, lessonsByModule.getOrDefault(module.getId(), List.of())))
            .toList());
  }

  private List<TrainingModule> modulesOf(Collection<UUID> courseIds) {
    return courseIds.isEmpty()
        ? List.of()
        : modules.findByCourseIdInOrderByPositionAscCreatedAtAsc(courseIds);
  }

  private Map<UUID, List<Lesson>> lessonsOf(Collection<UUID> moduleIds) {
    if (moduleIds.isEmpty()) {
      return Map.of();
    }
    return lessons.findByModuleIdInOrderByPositionAscCreatedAtAsc(moduleIds).stream()
        .collect(Collectors.groupingBy(Lesson::getModuleId));
  }

  private Course find(UUID id) {
    return repository.findById(id).orElseThrow(CourseNotFoundException::new);
  }
}
