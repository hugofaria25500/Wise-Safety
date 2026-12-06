package pt.wisesafety.training;

import java.util.HashSet;
import java.util.List;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.training.dto.CategoryResponse;
import pt.wisesafety.training.dto.CreateCategoryRequest;
import pt.wisesafety.training.dto.UpdateCategoryRequest;

/** Admin rules for categories. Only admins reach this service (the {@code /admin} API). */
@Service
@Transactional(readOnly = true)
public class CategoryService {

  private final CategoryRepository repository;
  private final TrainingModuleRepository modules;

  CategoryService(CategoryRepository repository, TrainingModuleRepository modules) {
    this.repository = repository;
    this.modules = modules;
  }

  public PageResponse<CategoryResponse> list(
      @Nullable CategoryStatus status, @Nullable String search, Pageable pageable) {
    Specification<Category> spec = Specification.unrestricted();
    if (status != null) {
      spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
    }
    if (search != null && !search.isBlank()) {
      spec = spec.and(CatalogSpecifications.titleContains(search.trim()));
    }
    return PageResponse.from(repository.findAll(spec, pageable), CatalogMapper::toResponse);
  }

  public CategoryResponse get(UUID id) {
    return CatalogMapper.toResponse(find(id));
  }

  @Transactional
  public CategoryResponse create(CreateCategoryRequest request) {
    requireValidModules(request.moduleIds());
    Category category =
        new Category(
            request.title().trim(),
            request.description().trim(),
            request.icon(),
            request.status(),
            request.moduleIds());
    return CatalogMapper.toResponse(repository.saveAndFlush(category));
  }

  @Transactional
  public CategoryResponse update(UUID id, UpdateCategoryRequest request) {
    Category category = find(id);
    if (!category.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(Category.class, id);
    }
    requireValidModules(request.moduleIds());
    category.update(
        request.title().trim(),
        request.description().trim(),
        request.icon(),
        request.status(),
        request.moduleIds());
    return CatalogMapper.toResponse(repository.saveAndFlush(category));
  }

  @Transactional
  public void delete(UUID id) {
    repository.delete(find(id));
  }

  private void requireValidModules(List<UUID> moduleIds) {
    if (new HashSet<>(moduleIds).size() != moduleIds.size()) {
      throw new BusinessRuleException(
          "category.duplicateModules", "A module can only appear once in a category.");
    }
    if (modules.findAllById(moduleIds).size() != moduleIds.size()) {
      throw new BusinessRuleException(
          "category.unknownModule", "One of the modules doesn't exist.");
    }
  }

  private Category find(UUID id) {
    return repository.findById(id).orElseThrow(CategoryNotFoundException::new);
  }
}
