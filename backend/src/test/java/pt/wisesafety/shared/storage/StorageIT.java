package pt.wisesafety.shared.storage;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import pt.wisesafety.support.IntegrationTest;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.NoSuchBucketException;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

/**
 * The storage wiring works against a real S3 API (RustFS): uploads, and presigned URLs that a
 * browser or video player can use without credentials.
 */
class StorageIT extends IntegrationTest {

  private static final Duration TTL = Duration.ofMinutes(5);

  private final HttpClient http = HttpClient.newHttpClient();

  @Autowired private S3Client s3;
  @Autowired private S3Presigner presigner;
  @Autowired private StorageProperties properties;

  private String bucket;

  @BeforeEach
  void createBucket() {
    bucket = properties.buckets().videos();
    try {
      s3.headBucket(request -> request.bucket(bucket));
    } catch (NoSuchBucketException missing) {
      s3.createBucket(request -> request.bucket(bucket));
    }
  }

  @Test
  void presignedGetUrlDownloadsAnUploadedObject() throws Exception {
    String key = "test/" + UUID.randomUUID() + ".txt";
    s3.putObject(request -> request.bucket(bucket).key(key), RequestBody.fromString("hello"));

    URI url =
        presigner
            .presignGetObject(request ->
                request.signatureDuration(TTL).getObjectRequest(get -> get.bucket(bucket).key(key)))
            .url()
            .toURI();
    HttpResponse<String> response =
        http.send(HttpRequest.newBuilder(url).GET().build(), HttpResponse.BodyHandlers.ofString());

    assertThat(response.statusCode()).isEqualTo(200);
    assertThat(response.body()).isEqualTo("hello");
  }

  @Test
  void presignedPutUrlUploadsWithoutCredentials() throws Exception {
    String key = "test/" + UUID.randomUUID() + ".txt";
    URI url =
        presigner
            .presignPutObject(request ->
                request.signatureDuration(TTL).putObjectRequest(put -> put.bucket(bucket).key(key)))
            .url()
            .toURI();

    HttpResponse<Void> response =
        http.send(
            HttpRequest.newBuilder(url)
                .PUT(HttpRequest.BodyPublishers.ofString("uploaded"))
                .build(),
            HttpResponse.BodyHandlers.discarding());

    assertThat(response.statusCode()).isEqualTo(200);
    assertThat(s3.getObjectAsBytes(request -> request.bucket(bucket).key(key)).asUtf8String())
        .isEqualTo("uploaded");
  }

  @Test
  void urlWithoutSignatureIsRejected() throws Exception {
    String key = "test/" + UUID.randomUUID() + ".txt";
    s3.putObject(request -> request.bucket(bucket).key(key), RequestBody.fromString("secret"));
    URI unsigned = URI.create(properties.endpoint() + "/" + bucket + "/" + key);

    HttpResponse<Void> response =
        http.send(
            HttpRequest.newBuilder(unsigned).GET().build(), HttpResponse.BodyHandlers.discarding());

    assertThat(response.statusCode()).isEqualTo(403);
  }
}
