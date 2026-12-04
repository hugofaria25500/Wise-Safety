package pt.wisesafety.shared.storage;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import org.jspecify.annotations.Nullable;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Object storage settings under {@code app.storage.*}: Cloudflare R2 in production, RustFS in dev
 * and tests (both speak the S3 API). Validated at startup. See ADR 0006 and 0012.
 *
 * @param endpoint S3 API endpoint, e.g. {@code https://<account-id>.r2.cloudflarestorage.com}
 * @param publicEndpoint endpoint written into presigned URLs, when browsers reach the store under
 *     another host than the backend does (dev in Docker). Optional: defaults to {@code endpoint}.
 * @param region signing region; R2 uses {@code auto}
 * @param accessKeyId API token key id. Always from the environment.
 * @param secretAccessKey API token secret. Always from the environment.
 * @param buckets bucket names
 */
@Validated
@ConfigurationProperties("app.storage")
public record StorageProperties(
    @NotNull URI endpoint,
    @Nullable URI publicEndpoint,
    @NotBlank String region,
    @NotBlank String accessKeyId,
    @NotBlank String secretAccessKey,
    @Valid @NotNull Buckets buckets) {

  /** The endpoint presigned URLs point to. */
  public URI presignEndpoint() {
    // An unset STORAGE_PUBLIC_ENDPOINT arrives as an empty URI, not null.
    boolean isSet = publicEndpoint != null && !publicEndpoint.toString().isBlank();
    return isSet ? publicEndpoint : endpoint;
  }

  /**
   * @param videos private bucket: HLS videos, read only through presigned URLs
   * @param media public bucket: publication images
   */
  public record Buckets(@NotBlank String videos, @NotBlank String media) {}
}
