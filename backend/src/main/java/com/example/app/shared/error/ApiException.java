package com.example.app.shared.error;

import org.springframework.http.HttpStatus;

/**
 * Base class for expected, business-level errors. Each carries an HTTP status and a stable,
 * machine-readable {@code code} (e.g. {@code project.notFound}) that the frontend maps to a
 * translated message. Throw a subclass from services; {@link GlobalExceptionHandler} does the rest.
 */
public abstract class ApiException extends RuntimeException {

  private final HttpStatus status;
  private final String code;

  protected ApiException(HttpStatus status, String code, String message) {
    super(message);
    this.status = status;
    this.code = code;
  }

  public HttpStatus getStatus() {
    return status;
  }

  public String getCode() {
    return code;
  }
}
