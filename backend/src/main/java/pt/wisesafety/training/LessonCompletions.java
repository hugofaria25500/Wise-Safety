package pt.wisesafety.training;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** The lessons each user has finished. Plain SQL: the table is a link with no entity of its own. */
@Component
class LessonCompletions {

  private final JdbcClient jdbc;
  private final Clock clock;

  LessonCompletions(JdbcClient jdbc, Clock clock) {
    this.jdbc = jdbc;
    this.clock = clock;
  }

  List<UUID> lessonIdsOf(UUID userId) {
    return jdbc.sql("select lesson_id from training_lesson_completions where user_id = :userId")
        .param("userId", userId)
        .query(UUID.class)
        .list();
  }

  /** Idempotent, and safe when two requests arrive together. */
  void mark(UUID userId, UUID lessonId) {
    jdbc.sql(
            """
            insert into training_lesson_completions (user_id, lesson_id, completed_at)
            values (:userId, :lessonId, :completedAt)
            on conflict do nothing
            """)
        .param("userId", userId)
        .param("lessonId", lessonId)
        .param("completedAt", Timestamp.from(Instant.now(clock)))
        .update();
  }
}
