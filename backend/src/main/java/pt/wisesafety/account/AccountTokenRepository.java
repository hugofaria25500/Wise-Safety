package pt.wisesafety.account;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface AccountTokenRepository extends JpaRepository<AccountToken, UUID> {

  Optional<AccountToken> findByTokenHashAndType(String tokenHash, AccountTokenType type);

  /** Links of these users that were not used yet (expired ones included: callers compare dates). */
  List<AccountToken> findByUserIdInAndTypeAndUsedAtIsNull(
      Collection<UUID> userIds, AccountTokenType type);

  /** Used when sending a new link: the old ones stop working. */
  @Modifying
  @Query(
      """
      update AccountToken t set t.usedAt = :now, t.updatedAt = :now
      where t.userId = :userId and t.type = :type and t.usedAt is null
      """)
  int invalidateOpen(
      @Param("userId") UUID userId,
      @Param("type") AccountTokenType type,
      @Param("now") Instant now);
}
