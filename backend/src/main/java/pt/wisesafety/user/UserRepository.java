package pt.wisesafety.user;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface UserRepository extends JpaRepository<User, UUID>, JpaSpecificationExecutor<User> {

  Optional<User> findByEmailIgnoreCase(String email);

  boolean existsByEmailIgnoreCase(String email);

  boolean existsByOrganizationId(UUID organizationId);

  /**
   * Sets the last login time without touching the row version. Two logins of the same person at
   * once (two devices, a double click) must not fail with a version conflict.
   */
  // Flush first: a user changed earlier in the same transaction is written before this update.
  @Modifying(flushAutomatically = true)
  @Query("update User u set u.lastLoginAt = :at where u.id = :id")
  void updateLastLoginAt(@Param("id") UUID id, @Param("at") Instant at);
}
