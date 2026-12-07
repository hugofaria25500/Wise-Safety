package pt.wisesafety.training;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.training.dto.CreateModuleRequest;
import pt.wisesafety.training.dto.ModuleResponse;
import pt.wisesafety.training.dto.UpdateModuleRequest;

/** Admin rules for modules. A module's response carries its lessons and its categories. */
@Service
@Transactional(readOnly = true)
class ModuleService {

  private final TrainingModuleRepository repository;
  private final LessonRepository lessons;
  private final CategoryRepository categories;
  private final VideoStorage storage;

  ModuleService(
      TrainingModuleRepository repository,
      LessonRepository lessons,
      CategoryRepository categories,
      VideoStorage storage) {
    this.storage = storage;
    this.repository = repository;
    this.lessons = lessons;
    this.categories = categories;
  }

  public PageResponse<ModuleResponse> list(@Nullable String search, Pageable pageable) {
    Specification<TrainingModule> spec = Specification.unrestricted();
    if (search != null && !search.isBlank()) {
      spec = spec.and(CatalogSpecifications.titleContains(search.trim()));
    }
    Page<TrainingModule> page = repository.findAll(spec, pageable);
    // Two queries for the whole page, instead of two per module.
    List<UUID> ids = page.getContent().stream().map(TrainingModule::getId).toList();
    Map<UUID, List<Lesson>> lessonsByModule = lessonsByModule(ids);
    Map<UUID, List<UUID>> categoriesByModule = categoriesByModule(ids);
    return PageResponse.from(
        page,
        module ->
            CatalogMapper.toResponse(
                module,
                lessonsByModule.getOrDefault(module.getId(), List.of()),
                categoriesByModule.getOrDefault(module.getId(), List.of())));
  }

  public ModuleResponse get(UUID id) {
    return respond(find(id));
  }

  @Transactional
  public ModuleResponse create(CreateModuleRequest request) {
    TrainingModule module =
        repository.saveAndFlush(
            new TrainingModule(request.title().trim(), request.description().trim()));
    return respond(module);
  }

  @Transactional
  public ModuleResponse update(UUID id, UpdateModuleRequest request) {
    TrainingModule module = find(id);
    if (!module.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(TrainingModule.class, id);
    }
    module.update(request.title().trim(), request.description().trim());
    return respond(repository.saveAndFlush(module));
  }

  /** Deletes the module and its lessons. A module that a category includes can't be deleted. */
  @Transactional
  public void delete(UUID id) {
    TrainingModule module = find(id);
    if (categories.existsByModuleId(id)) {
      throw new ModuleInUseException();
    }
    List<String> videoKeys =
        LessonService.videoKeys(lessons.findByModuleIdOrderByPositionAscCreatedAtAsc(id));
    try {
      repository.delete(module);
      repository.flush();
      storage.deleteAfterCommit(videoKeys);
    } catch (DataIntegrityViolationException e) {
      // A category added the module between the check above and the delete: the foreign key
      // refused.
      throw new ModuleInUseException();
    }
  }

  private ModuleResponse respond(TrainingModule module) {
    List<UUID> ids = List.of(module.getId());
    return CatalogMapper.toResponse(
        module,
        lessonsByModule(ids).getOrDefault(module.getId(), List.of()),
        categoriesByModule(ids).getOrDefault(module.getId(), List.of()));
  }

  private Map<UUID, List<Lesson>> lessonsByModule(Collection<UUID> moduleIds) {
    if (moduleIds.isEmpty()) {
      return Map.of();
    }
    return lessons.findByModuleIdInOrderByPositionAscCreatedAtAsc(moduleIds).stream()
        .collect(Collectors.groupingBy(Lesson::getModuleId));
  }

  private Map<UUID, List<UUID>> categoriesByModule(Collection<UUID> moduleIds) {
    Map<UUID, List<UUID>> result = new HashMap<>();
    if (moduleIds.isEmpty()) {
      return result;
    }
    for (Object[] row : categories.findCategoryIdsByModuleIds(moduleIds)) {
      result.computeIfAbsent((UUID) row[1], key -> new ArrayList<>()).add((UUID) row[0]);
    }
    return result;
  }

  private TrainingModule find(UUID id) {
    return repository.findById(id).orElseThrow(ModuleNotFoundException::new);
  }
}
