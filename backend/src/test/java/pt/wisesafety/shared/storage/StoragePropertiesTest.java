package pt.wisesafety.shared.storage;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import org.junit.jupiter.api.Test;

class StoragePropertiesTest {

  private static final URI INTERNAL = URI.create("http://storage:9000");
  private static final StorageProperties.Buckets BUCKETS =
      new StorageProperties.Buckets("videos", "media");

  @Test
  void presignedUrlsUseThePublicEndpointWhenSet() {
    URI publicEndpoint = URI.create("http://localhost:9000");
    var properties =
        new StorageProperties(INTERNAL, publicEndpoint, "auto", "id", "secret", BUCKETS);

    assertThat(properties.presignEndpoint()).isEqualTo(publicEndpoint);
  }

  @Test
  void presignedUrlsFallBackToTheEndpointWhenPublicEndpointIsMissingOrEmpty() {
    var missing = new StorageProperties(INTERNAL, null, "auto", "id", "secret", BUCKETS);
    var empty = new StorageProperties(INTERNAL, URI.create(""), "auto", "id", "secret", BUCKETS);

    assertThat(missing.presignEndpoint()).isEqualTo(INTERNAL);
    assertThat(empty.presignEndpoint()).isEqualTo(INTERNAL);
  }
}
