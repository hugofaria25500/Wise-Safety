package pt.wisesafety.support;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.wait.strategy.Wait;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

/**
 * Starts real infrastructure in Docker for integration tests: PostgreSQL (never H2), RustFS (an
 * S3-compatible store standing in for Cloudflare R2) and Mailpit (an SMTP server with an inbox
 * API). Spring reuses the same containers for every test class that shares this configuration.
 */
@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {

  /** Keep in sync with the image in compose.yml. */
  public static final String POSTGRES_IMAGE = "postgres:18-alpine";

  /** Keep in sync with the image in compose.yml. */
  public static final String RUSTFS_IMAGE = "rustfs/rustfs:1.0.7";

  /** Keep in sync with the image in compose.yml. */
  public static final String MAILPIT_IMAGE = "axllent/mailpit:v1.34";

  /** Port of Mailpit's HTTP API (inbox), used by tests to read sent emails. */
  public static final int MAILPIT_API_PORT = 8025;

  private static final String STORAGE_ACCESS_KEY = "test-access-key";
  private static final String STORAGE_SECRET_KEY = "test-secret-key";

  @Bean
  @ServiceConnection
  PostgreSQLContainer postgresContainer() {
    return new PostgreSQLContainer(DockerImageName.parse(POSTGRES_IMAGE));
  }

  @Bean
  GenericContainer<?> storageContainer() {
    return new GenericContainer<>(DockerImageName.parse(RUSTFS_IMAGE))
        .withExposedPorts(9000)
        .withEnv("RUSTFS_ACCESS_KEY", STORAGE_ACCESS_KEY)
        .withEnv("RUSTFS_SECRET_KEY", STORAGE_SECRET_KEY)
        .waitingFor(Wait.forHttp("/health").forPort(9000));
  }

  @Bean
  GenericContainer<?> mailContainer() {
    return new GenericContainer<>(DockerImageName.parse(MAILPIT_IMAGE))
        .withExposedPorts(1025, MAILPIT_API_PORT)
        .waitingFor(Wait.forHttp("/livez").forPort(MAILPIT_API_PORT));
  }

  @Bean
  DynamicPropertyRegistrar mailProperties(
      @Qualifier("mailContainer") GenericContainer<?> mailContainer) {
    return registry -> {
      registry.add("spring.mail.host", mailContainer::getHost);
      registry.add("spring.mail.port", () -> mailContainer.getMappedPort(1025));
    };
  }

  @Bean
  DynamicPropertyRegistrar storageProperties(
      @Qualifier("storageContainer") GenericContainer<?> storageContainer) {
    return registry -> {
      registry.add(
          "app.storage.endpoint",
          () ->
              "http://" + storageContainer.getHost() + ":" + storageContainer.getMappedPort(9000));
      registry.add("app.storage.region", () -> "us-east-1"); // RustFS default region
      registry.add("app.storage.access-key-id", () -> STORAGE_ACCESS_KEY);
      registry.add("app.storage.secret-access-key", () -> STORAGE_SECRET_KEY);
    };
  }
}
