package pt.wisesafety.organization;

import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pt.wisesafety.organization.dto.CreateOrganizationRequest;
import pt.wisesafety.organization.dto.OrganizationResponse;
import pt.wisesafety.organization.dto.UpdateOrganizationRequest;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.user.UserService;

/**
 * Business rules for organizations. Only admins reach this service (the {@code /admin} API is
 * restricted in SecurityConfig), so there is no per-user ownership here.
 */
@Service
@Transactional(readOnly = true)
public class OrganizationService {

  private final OrganizationRepository repository;
  private final OrganizationMapper mapper;
  private final UserService userService;

  OrganizationService(
      OrganizationRepository repository, OrganizationMapper mapper, UserService userService) {
    this.repository = repository;
    this.mapper = mapper;
    this.userService = userService;
  }

  public PageResponse<OrganizationResponse> list(
      @Nullable OrganizationType type, @Nullable String search, Pageable pageable) {
    Specification<Organization> spec = Specification.unrestricted();
    if (type != null) {
      spec = spec.and(OrganizationSpecifications.hasType(type));
    }
    if (search != null && !search.isBlank()) {
      spec = spec.and(OrganizationSpecifications.nameContains(search.trim()));
    }
    return PageResponse.from(repository.findAll(spec, pageable), mapper::toResponse);
  }

  public OrganizationResponse get(UUID id) {
    return mapper.toResponse(find(id));
  }

  @Transactional
  public OrganizationResponse create(CreateOrganizationRequest request) {
    String name = request.name().trim();
    if (repository.existsByNameIgnoreCase(name)) {
      throw new OrganizationNameAlreadyExistsException();
    }
    return mapper.toResponse(repository.saveAndFlush(new Organization(name, request.type())));
  }

  @Transactional
  public OrganizationResponse update(UUID id, UpdateOrganizationRequest request) {
    Organization organization = find(id);
    if (!organization.getVersion().equals(request.version())) {
      throw new ObjectOptimisticLockingFailureException(Organization.class, id);
    }
    String name = request.name().trim();
    if (repository.existsByNameIgnoreCaseAndIdNot(name, id)) {
      throw new OrganizationNameAlreadyExistsException();
    }
    organization.update(name, request.type());
    return mapper.toResponse(repository.saveAndFlush(organization));
  }

  @Transactional
  public void delete(UUID id) {
    Organization organization = find(id);
    if (userService.existsInOrganization(id)) {
      throw new OrganizationHasUsersException();
    }
    repository.delete(organization);
  }

  private Organization find(UUID id) {
    return repository.findById(id).orElseThrow(OrganizationNotFoundException::new);
  }
}
