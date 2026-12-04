package pt.wisesafety.email;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface OutboxEmailRepository extends JpaRepository<OutboxEmail, UUID> {

  /**
   * Locks the next due email for the current transaction. {@code SKIP LOCKED} lets several app
   * instances send in parallel without picking the same row.
   */
  @Query(
      value =
          """
          select * from email_outbox
          where status = 'PENDING' and next_attempt_at <= :now
          order by next_attempt_at
          limit 1
          for update skip locked
          """,
      nativeQuery = true)
  Optional<OutboxEmail> lockNextDue(@Param("now") Instant now);

  long countBySentAtGreaterThanEqual(Instant since);
}
