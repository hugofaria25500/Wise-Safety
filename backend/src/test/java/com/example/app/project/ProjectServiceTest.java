package com.example.app.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.app.project.dto.CreateProjectRequest;
import com.example.app.project.dto.ProjectResponse;
import com.example.app.project.dto.UpdateProjectRequest;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.util.ReflectionTestUtils;

/** Business rules of ProjectService in isolation (no Spring, no database). */
@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

  private static final UUID OWNER = UUID.randomUUID();

  @Mock private ProjectRepository repository;

  private ProjectService service;

  @BeforeEach
  void setUp() {
    service = new ProjectService(repository, new ProjectMapperImpl());
  }

  @Test
  void createTrimsNameAndTurnsBlankDescriptionIntoNull() {
    when(repository.saveAndFlush(any(Project.class)))
        .thenAnswer(call -> persisted(call.getArgument(0)));

    ProjectResponse created = service.create(OWNER, new CreateProjectRequest("  Website ", "   "));

    assertThat(created.name()).isEqualTo("Website");
    assertThat(created.description()).isNull();
    assertThat(created.status()).isEqualTo(ProjectStatus.ACTIVE);
  }

  @Test
  void createRejectsDuplicateName() {
    when(repository.existsByOwnerIdAndNameIgnoreCase(OWNER, "Website")).thenReturn(true);

    assertThatThrownBy(() -> service.create(OWNER, new CreateProjectRequest("Website", null)))
        .isInstanceOf(ProjectNameAlreadyExistsException.class);
    verify(repository, never()).saveAndFlush(any());
  }

  @Test
  void getThrowsNotFoundForMissingOrForeignProject() {
    UUID id = UUID.randomUUID();
    when(repository.findByIdAndOwnerId(id, OWNER)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.get(id, OWNER)).isInstanceOf(ProjectNotFoundException.class);
  }

  @Test
  void updateRejectsStaleVersion() {
    Project project = persisted(new Project(OWNER, "Website", null));
    when(repository.findByIdAndOwnerId(project.getId(), OWNER)).thenReturn(Optional.of(project));

    assertThatThrownBy(
            () -> service.update(project.getId(), OWNER, new UpdateProjectRequest("New", null, 5L)))
        .isInstanceOf(ObjectOptimisticLockingFailureException.class);
  }

  @Test
  void updateRejectsArchivedProject() {
    Project project = persisted(new Project(OWNER, "Website", null));
    project.archive();
    when(repository.findByIdAndOwnerId(project.getId(), OWNER)).thenReturn(Optional.of(project));

    assertThatThrownBy(
            () -> service.update(project.getId(), OWNER, new UpdateProjectRequest("New", null, 0L)))
        .isInstanceOf(ProjectArchivedException.class);
  }

  @Test
  void updateRejectsNameUsedByAnotherProject() {
    Project project = persisted(new Project(OWNER, "Website", null));
    when(repository.findByIdAndOwnerId(project.getId(), OWNER)).thenReturn(Optional.of(project));
    when(repository.existsByOwnerIdAndNameIgnoreCaseAndIdNot(OWNER, "Taken", project.getId()))
        .thenReturn(true);

    assertThatThrownBy(() ->
            service.update(project.getId(), OWNER, new UpdateProjectRequest("Taken", null, 0L)))
        .isInstanceOf(ProjectNameAlreadyExistsException.class);
  }

  @Test
  void archiveIsIdempotent() {
    Project project = persisted(new Project(OWNER, "Website", null));
    project.archive();
    when(repository.findByIdAndOwnerId(project.getId(), OWNER)).thenReturn(Optional.of(project));

    ProjectResponse result = service.archive(project.getId(), OWNER);

    assertThat(result.status()).isEqualTo(ProjectStatus.ARCHIVED);
    verify(repository, never()).saveAndFlush(any());
  }

  /** Simulates what the database does on insert: sets the version. */
  private static Project persisted(Project project) {
    ReflectionTestUtils.setField(project, "version", 0L);
    return project;
  }
}
