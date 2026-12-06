package pt.wisesafety.training;

import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface TrainingModuleRepository
    extends JpaRepository<TrainingModule, UUID>, JpaSpecificationExecutor<TrainingModule> {

  long countByIdIn(Collection<UUID> ids);

  /** Loads the module and bumps its version when the transaction commits. */
  @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
  @Query("select m from TrainingModule m where m.id = :id")
  Optional<TrainingModule> findForReorder(@Param("id") UUID id);
}
