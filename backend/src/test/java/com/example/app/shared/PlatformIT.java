package com.example.app.shared;

import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.app.support.IntegrationTest;
import org.junit.jupiter.api.Test;

/** Cross-cutting behavior: security headers, correlation id, error format, health. */
class PlatformIT extends IntegrationTest {

  @Test
  void responsesCarrySecurityHeaders() throws Exception {
    mockMvc
        .perform(get("/api/v1/users/me"))
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(header().string("X-Frame-Options", "DENY"))
        .andExpect(header().string("Referrer-Policy", "no-referrer"))
        .andExpect(header().exists("Content-Security-Policy"));
  }

  @Test
  void validCorrelationIdIsEchoedAndIncludedInErrors() throws Exception {
    mockMvc
        .perform(get("/api/v1/users/me").header("X-Correlation-Id", "test-correlation-123"))
        .andExpect(header().string("X-Correlation-Id", "test-correlation-123"))
        .andExpect(jsonPath("$.correlationId").value("test-correlation-123"));
  }

  @Test
  void unsafeCorrelationIdIsReplaced() throws Exception {
    mockMvc
        .perform(get("/api/v1/users/me").header("X-Correlation-Id", "bad\nvalue"))
        .andExpect(header().string("X-Correlation-Id", matchesPattern("[0-9a-f-]{36}")));
  }

  @Test
  void unknownRouteReturns404ProblemDetails() throws Exception {
    mockMvc
        .perform(get("/api/v1/does-not-exist").header("Authorization", newUserBearer()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("resource.notFound"));
  }

  @Test
  void healthIsPublic() throws Exception {
    mockMvc
        .perform(get("/actuator/health"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("UP"));
  }
}
