package com.example.app.shared;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.app.support.IntegrationTest;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;

/**
 * Exports the OpenAPI contract to {@code docs/api/openapi.json} on every {@code ./mvnw verify}. The
 * frontend generates its API client from that file, and committing it makes every contract change
 * visible in the pull request diff.
 */
class OpenApiContractIT extends IntegrationTest {

  private static final Path CONTRACT = Path.of("..", "docs", "api", "openapi.json");

  @Test
  void exportsTheOpenApiContract() throws Exception {
    String spec =
        mockMvc
            .perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString(StandardCharsets.UTF_8);

    assertThat(spec).contains("/api/v1/projects", "/api/v1/auth/login", "bearerAuth");

    Files.createDirectories(CONTRACT.getParent());
    // The pretty printer uses the OS line separator; always write LF so the file is identical on
    // Windows and in CI (otherwise git reports a change on every Windows run).
    String normalized = spec.replace("\r\n", "\n").strip() + "\n";
    Files.writeString(CONTRACT, normalized, StandardCharsets.UTF_8);
  }
}
