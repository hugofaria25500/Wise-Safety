package pt.wisesafety.training;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface CourseRepository extends JpaRepository<Course, UUID>, JpaSpecificationExecutor<Course> {

  /** Loads the course and bumps its version when the transaction commits. */
  @Lock(LockModeType.OPTIMISTIC_FORCE_INCREMENT)
  @Query("select c from Course c where c.id = :id")
  Optional<Course> findForReorder(@Param("id") UUID id);

  /** Whether the module belongs to a published course. */
  @Query(
      """
      select count(c) > 0 from Course c, TrainingModule m
      where m.id = :moduleId and c.id = m.courseId
        and c.status = pt.wisesafety.training.CourseStatus.PUBLISHED
      """)
  boolean existsPublishedWithModule(@Param("moduleId") UUID moduleId);
}
