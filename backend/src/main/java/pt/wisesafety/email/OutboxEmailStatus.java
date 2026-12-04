package pt.wisesafety.email;

/** Lifecycle of an outbox email. */
enum OutboxEmailStatus {
  /** Waiting to be sent (first try or retry). */
  PENDING,
  SENT,
  /** Gave up after the last retry. */
  FAILED
}
