package com.example.app.project;

import com.example.app.shared.persistence.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * A project owned by one user. This is the reference feature: copy its shape (entity, repository,
 * service, controller, mapper, DTOs, tests) when building a new feature.
 */
@Entity
@Table(name = "projects")
public class Project extends BaseEntity {

  @Column(name = "owner_id", nullable = false, updatable = false)
  private UUID ownerId;

  @Column(nullable = false, length = 120)
  private String name;

  @Column(length = 2000)
  private @Nullable String description;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private ProjectStatus status = ProjectStatus.ACTIVE;

  protected Project() {
    // for JPA
  }

  public Project(UUID ownerId, String name, @Nullable String description) {
    this.ownerId = ownerId;
    this.name = name;
    this.description = description;
  }

  void update(String name, @Nullable String description) {
    this.name = name;
    this.description = description;
  }

  void archive() {
    this.status = ProjectStatus.ARCHIVED;
  }

  boolean isArchived() {
    return status == ProjectStatus.ARCHIVED;
  }

  public UUID getOwnerId() {
    return ownerId;
  }

  public String getName() {
    return name;
  }

  public @Nullable String getDescription() {
    return description;
  }

  public ProjectStatus getStatus() {
    return status;
  }
}
