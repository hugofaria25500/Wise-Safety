package pt.wisesafety.organization;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.test.util.ReflectionTestUtils;
import pt.wisesafety.organization.dto.CreateOrganizationRequest;
import pt.wisesafety.organization.dto.OrganizationResponse;
import pt.wisesafety.organization.dto.UpdateOrganizationRequest;
import pt.wisesafety.user.UserService;

/** Business rules of OrganizationService in isolation (no Spring, no database). */
@ExtendWith(MockitoExtension.class)
class OrganizationServiceTest {

  @Mock private OrganizationRepository repository;
  @Mock private UserService userService;

  private OrganizationService service;

  @BeforeEach
  void setUp() {
    service = new OrganizationService(repository, new OrganizationMapperImpl(), userService);
  }

  @Test
  void createTrimsTheName() {
    when(repository.saveAndFlush(any(Organization.class)))
        .thenAnswer(call -> persisted(call.getArgument(0)));

    OrganizationResponse created =
        service.create(new CreateOrganizationRequest("  ACME  ", OrganizationType.COMPANY));

    assertThat(created.name()).isEqualTo("ACME");
    assertThat(created.type()).isEqualTo(OrganizationType.COMPANY);
  }

  @Test
  void createRejectsADuplicateName() {
    when(repository.existsByNameIgnoreCase("ACME")).thenReturn(true);

    assertThatThrownBy(
            () -> service.create(new CreateOrganizationRequest("ACME", OrganizationType.COMPANY)))
        .isInstanceOf(OrganizationNameAlreadyExistsException.class);
    verify(repository, never()).saveAndFlush(any());
  }

  @Test
  void getThrowsNotFoundForAMissingOrganization() {
    UUID id = UUID.randomUUID();
    when(repository.findById(id)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.get(id)).isInstanceOf(OrganizationNotFoundException.class);
  }

  @Test
  void updateRejectsAStaleVersion() {
    Organization organization = persisted(new Organization("ACME", OrganizationType.COMPANY));
    when(repository.findById(organization.getId())).thenReturn(Optional.of(organization));

    assertThatThrownBy(() ->
            service.update(
                organization.getId(),
                new UpdateOrganizationRequest("New", OrganizationType.OTHER, 5L)))
        .isInstanceOf(ObjectOptimisticLockingFailureException.class);
  }

  @Test
  void updateRejectsANameUsedByAnotherOrganization() {
    Organization organization = persisted(new Organization("ACME", OrganizationType.COMPANY));
    when(repository.findById(organization.getId())).thenReturn(Optional.of(organization));
    when(repository.existsByNameIgnoreCaseAndIdNot("Taken", organization.getId())).thenReturn(true);

    assertThatThrownBy(() ->
            service.update(
                organization.getId(),
                new UpdateOrganizationRequest("Taken", OrganizationType.COMPANY, 0L)))
        .isInstanceOf(OrganizationNameAlreadyExistsException.class);
  }

  @Test
  void updateChangesNameAndType() {
    Organization organization = persisted(new Organization("ACME", OrganizationType.COMPANY));
    when(repository.findById(organization.getId())).thenReturn(Optional.of(organization));
    when(repository.saveAndFlush(organization)).thenReturn(organization);

    OrganizationResponse updated =
        service.update(
            organization.getId(),
            new UpdateOrganizationRequest(" Uni ", OrganizationType.UNIVERSITY, 0L));

    assertThat(updated.name()).isEqualTo("Uni");
    assertThat(updated.type()).isEqualTo(OrganizationType.UNIVERSITY);
  }

  @Test
  void deleteRefusesWhileUsersBelongToTheOrganization() {
    Organization organization = persisted(new Organization("ACME", OrganizationType.COMPANY));
    when(repository.findById(organization.getId())).thenReturn(Optional.of(organization));
    when(userService.existsInOrganization(organization.getId())).thenReturn(true);

    assertThatThrownBy(() -> service.delete(organization.getId()))
        .isInstanceOf(OrganizationHasUsersException.class);
    verify(repository, never()).delete(any(Organization.class));
  }

  @Test
  void deleteRemovesAnEmptyOrganization() {
    Organization organization = persisted(new Organization("ACME", OrganizationType.COMPANY));
    when(repository.findById(organization.getId())).thenReturn(Optional.of(organization));

    service.delete(organization.getId());

    verify(repository).delete(organization);
  }

  @Test
  void createReportsADuplicateNameCaughtByTheDatabase() {
    when(repository.saveAndFlush(any(Organization.class)))
        .thenThrow(new DataIntegrityViolationException("uq_organizations_name"));

    assertThatThrownBy(
            () -> service.create(new CreateOrganizationRequest("ACME", OrganizationType.COMPANY)))
        .isInstanceOf(OrganizationNameAlreadyExistsException.class);
  }

  @Test
  void deleteReportsUsersAddedAfterTheCheck() {
    Organization organization = persisted(new Organization("ACME", OrganizationType.COMPANY));
    when(repository.findById(organization.getId())).thenReturn(Optional.of(organization));
    doThrow(new DataIntegrityViolationException("fk_users_organization_id"))
        .when(repository)
        .flush();

    assertThatThrownBy(() -> service.delete(organization.getId()))
        .isInstanceOf(OrganizationHasUsersException.class);
  }

  /** Simulates what JPA does on save: timestamps and version are set. */
  private static Organization persisted(Organization organization) {
    ReflectionTestUtils.invokeMethod(organization, "onCreate");
    ReflectionTestUtils.setField(organization, "version", 0L);
    return organization;
  }
}
