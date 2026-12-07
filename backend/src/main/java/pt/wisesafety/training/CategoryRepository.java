package pt.wisesafety.training;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface CategoryRepository
    extends JpaRepository<Category, UUID>, JpaSpecificationExecutor<Category> {

  /** Rows of (category id, module id): which of the given modules each category includes. */
  @Query(
      """
      select c.id, m from Category c join c.moduleIds m where m in :moduleIds order by c.title
      """)
  List<Object[]> findCategoryIdsByModuleIds(@Param("moduleIds") Collection<UUID> moduleIds);

  @Query("select count(c) > 0 from Category c join c.moduleIds m where m = :moduleId")
  boolean existsByModuleId(@Param("moduleId") UUID moduleId);

  /** Whether a published category includes the module. */
  @Query(
      """
      select count(c) > 0 from Category c join c.moduleIds m
      where m = :moduleId and c.status = pt.wisesafety.training.CategoryStatus.PUBLISHED
      """)
  boolean existsPublishedWithModule(@Param("moduleId") UUID moduleId);
}
