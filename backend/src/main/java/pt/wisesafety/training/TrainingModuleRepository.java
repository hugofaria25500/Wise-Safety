package pt.wisesafety.training;

import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface TrainingModuleRepository extends JpaRepository<TrainingModule, UUID> {

  List<TrainingModule> findByCourseIdOrderByPositionAscCreatedAtAsc(UUID courseId);

  List<TrainingModule> findByCourseIdInOrderByPositionAscCreatedAtAsc(Collection<UUID> courseIds);

  int countByCourseId(UUID courseId);

  /** Loads the module and bumps its version when the transaction commits. */
  @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
  @Query("select m from TrainingModule m where m.id = :id")
  Optional<TrainingModule> findForReorder(@Param("id") UUID id);
}
