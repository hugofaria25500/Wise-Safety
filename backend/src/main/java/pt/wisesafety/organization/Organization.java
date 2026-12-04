package pt.wisesafety.organization;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import pt.wisesafety.shared.persistence.BaseEntity;

/**
 * A company or university whose people are trained in the training area. This is the reference
 * feature: copy its shape (entity, repository, service, controller, mapper, DTOs, tests) for new
 * features.
 */
@Entity
@Table(name = "organizations")
public class Organization extends BaseEntity {

  @Column(nullable = false, length = 160)
  private String name;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private OrganizationType type;

  protected Organization() {
    // for JPA
  }

  public Organization(String name, OrganizationType type) {
    this.name = name;
    this.type = type;
  }

  void update(String name, OrganizationType type) {
    this.name = name;
    this.type = type;
  }

  public String getName() {
    return name;
  }

  public OrganizationType getType() {
    return type;
  }
}
