package pt.wisesafety.training;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface LessonRepository extends JpaRepository<Lesson, UUID> {

  List<Lesson> findByModuleIdOrderByPositionAscCreatedAtAsc(UUID moduleId);

  List<Lesson> findByModuleIdInOrderByPositionAscCreatedAtAsc(Collection<UUID> moduleIds);

  int countByModuleId(UUID moduleId);
}
