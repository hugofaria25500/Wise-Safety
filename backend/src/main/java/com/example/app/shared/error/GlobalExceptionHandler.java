package com.example.app.shared.error;

import com.example.app.shared.web.CorrelationIdFilter;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.core.PropertyReferenceException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Turns every exception into an RFC 9457 Problem Details response with two extra fields: {@code
 * code} (stable error code for the frontend) and {@code correlationId} (to find the request in the
 * logs). Never exposes stack traces or internal details.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  /** Validation messages that already are error codes, e.g. "project.name.required". */
  private static final Pattern ERROR_CODE =
      Pattern.compile("^[a-z][A-Za-z0-9]*(\\.[A-Za-z0-9]+)+$");

  private static final Map<Integer, String> DEFAULT_CODES =
      Map.of(
          400, "request.invalid",
          401, "auth.unauthorized",
          403, "auth.forbidden",
          404, "resource.notFound",
          405, "request.methodNotAllowed",
          409, "resource.conflict",
          415, "request.unsupportedMediaType",
          500, "server.error");

  @ExceptionHandler(ApiException.class)
  ResponseEntity<ProblemDetail> handleApiException(ApiException ex) {
    return problem(ex.getStatus(), ex.getCode(), ex.getMessage());
  }

  @ExceptionHandler(OptimisticLockingFailureException.class)
  ResponseEntity<ProblemDetail> handleOptimisticLock(OptimisticLockingFailureException ex) {
    return problem(
        HttpStatus.CONFLICT,
        "resource.stale",
        "The resource was changed by someone else. Reload and try again.");
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<ProblemDetail> handleDataIntegrity(DataIntegrityViolationException ex) {
    log.warn("Data integrity violation: {}", ex.getMostSpecificCause().getMessage());
    return problem(
        HttpStatus.CONFLICT, "resource.conflict", "The request conflicts with existing data.");
  }

  @ExceptionHandler(PropertyReferenceException.class)
  ResponseEntity<ProblemDetail> handleBadSortProperty(PropertyReferenceException ex) {
    return problem(HttpStatus.BAD_REQUEST, "request.invalidSort", "Unknown sort property.");
  }

  @ExceptionHandler(AuthenticationException.class)
  ResponseEntity<ProblemDetail> handleAuthentication(AuthenticationException ex) {
    return problem(HttpStatus.UNAUTHORIZED, "auth.unauthorized", "Authentication is required.");
  }

  @ExceptionHandler(AccessDeniedException.class)
  ResponseEntity<ProblemDetail> handleAccessDenied(AccessDeniedException ex) {
    return problem(HttpStatus.FORBIDDEN, "auth.forbidden", "You are not allowed to do this.");
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<ProblemDetail> handleUnexpected(Exception ex) {
    log.error("Unexpected error", ex);
    return problem(
        HttpStatus.INTERNAL_SERVER_ERROR, "server.error", "An unexpected error occurred.");
  }

  /** Bean Validation errors on request bodies: one entry per invalid field. */
  @Override
  protected @Nullable ResponseEntity<Object> handleMethodArgumentNotValid(
      MethodArgumentNotValidException ex,
      HttpHeaders headers,
      HttpStatusCode status,
      WebRequest request) {
    List<Map<String, String>> errors =
        ex.getBindingResult().getFieldErrors().stream().map(this::toFieldError).toList();
    ProblemDetail body =
        ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "One or more fields are invalid.");
    body.setTitle("Validation failed");
    body.setProperty("code", "validation.failed");
    body.setProperty("errors", errors);
    return handleExceptionInternal(ex, body, headers, HttpStatus.BAD_REQUEST, request);
  }

  /** Every Problem Details response (ours and Spring's built-in ones) passes through here. */
  @Override
  protected ResponseEntity<Object> createResponseEntity(
      @Nullable Object body, HttpHeaders headers, HttpStatusCode statusCode, WebRequest request) {
    if (body instanceof ProblemDetail detail) {
      enrich(detail);
    }
    return super.createResponseEntity(body, headers, statusCode, request);
  }

  private ResponseEntity<ProblemDetail> problem(HttpStatus status, String code, String detail) {
    ProblemDetail body = ProblemDetail.forStatusAndDetail(status, detail);
    body.setProperty("code", code);
    enrich(body);
    return ResponseEntity.status(status).body(body);
  }

  private void enrich(ProblemDetail detail) {
    Map<String, Object> properties = detail.getProperties();
    if (properties == null || !properties.containsKey("code")) {
      detail.setProperty("code", DEFAULT_CODES.getOrDefault(detail.getStatus(), "request.failed"));
    }
    detail.setProperty("correlationId", MDC.get(CorrelationIdFilter.MDC_KEY));
  }

  private Map<String, String> toFieldError(FieldError error) {
    String message = error.getDefaultMessage();
    String code =
        message != null && ERROR_CODE.matcher(message).matches()
            ? message
            : "validation." + lowerFirst(String.valueOf(error.getCode()));
    return Map.of("field", error.getField(), "code", code);
  }

  private static String lowerFirst(String value) {
    return value.isEmpty() ? value : Character.toLowerCase(value.charAt(0)) + value.substring(1);
  }
}
