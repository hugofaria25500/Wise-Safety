package com.example.app.project;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

interface ProjectRepository
    extends JpaRepository<Project, UUID>, JpaSpecificationExecutor<Project> {

  /** Always look projects up together with the owner: other users' projects "don't exist". */
  Optional<Project> findByIdAndOwnerId(UUID id, UUID ownerId);

  boolean existsByOwnerIdAndNameIgnoreCase(UUID ownerId, String name);

  boolean existsByOwnerIdAndNameIgnoreCaseAndIdNot(UUID ownerId, String name, UUID id);
}
