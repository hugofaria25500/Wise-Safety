package com.example.app.project;

import com.example.app.project.dto.CreateProjectRequest;
import com.example.app.project.dto.ProjectResponse;
import com.example.app.project.dto.UpdateProjectRequest;
import com.example.app.shared.web.PageResponse;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business rules for projects. Every method receives the current user's id and only ever touches
 * that user's projects (ownership check = lookup by id AND owner).
 */
@Service
@Transactional(readOnly = true)
public class ProjectService {

  private final ProjectRepository repository;
  private final ProjectMapper mapper;

  ProjectService(ProjectRepository repository, ProjectMapper mapper) {
    this.repository = repository;
    this.mapper = mapper;
  }

  public PageResponse<ProjectResponse> list(
      UUID ownerId, @Nullable ProjectStatus status, @Nullable String search, Pageable pageable) {
    Specification<Project> spec = ProjectSpecifications.ownedBy(ownerId);
    if (status != null) {
      spec = spec.and(ProjectSpecifications.hasStatus(status));
    }
    if (search != null && !search.isBlank()) {
      spec = spec.and(ProjectSpecifications.nameContains(search.trim()));
    }
    return PageResponse.from(repository.findAll(spec, pageable), mapper::toResponse);
  }

  public ProjectResponse get(UUID id, UUID ownerId) {
    return mapper.toResponse(findOwned(id, ownerId));
  }

  @Transactional
  public ProjectResponse create(UUID ownerId, CreateProjectRequest request) {
    String name = request.name().trim();
    if (repository.existsByOwnerIdAndNameIgnoreCase(ownerId, name)) {
      throw new ProjectNameAlreadyExistsException();
    }
    Project project = new Project(ownerId, name, normalize(request.description()));
    return mapper.toResponse(repository.saveAndFlush(project));
  }

  @Transactional
  public ProjectResponse update(UUID id, UUID ownerId, UpdateProjectRequest request) {
    Project project = findOwned(id, ownerId);
    if (!project.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(Project.class, id);
    }
    if (project.isArchived()) {
      throw new ProjectArchivedException();
    }
    String name = request.name().trim();
    if (repository.existsByOwnerIdAndNameIgnoreCaseAndIdNot(ownerId, name, id)) {
      throw new ProjectNameAlreadyExistsException();
    }
    project.update(name, normalize(request.description()));
    return mapper.toResponse(repository.saveAndFlush(project));
  }

  /** Idempotent: archiving an archived project changes nothing. */
  @Transactional
  public ProjectResponse archive(UUID id, UUID ownerId) {
    Project project = findOwned(id, ownerId);
    if (!project.isArchived()) {
      project.archive();
      repository.saveAndFlush(project);
    }
    return mapper.toResponse(project);
  }

  @Transactional
  public void delete(UUID id, UUID ownerId) {
    repository.delete(findOwned(id, ownerId));
  }

  private Project findOwned(UUID id, UUID ownerId) {
    return repository.findByIdAndOwnerId(id, ownerId).orElseThrow(ProjectNotFoundException::new);
  }

  private static @Nullable String normalize(@Nullable String text) {
    return text == null || text.isBlank() ? null : text.trim();
  }
}
