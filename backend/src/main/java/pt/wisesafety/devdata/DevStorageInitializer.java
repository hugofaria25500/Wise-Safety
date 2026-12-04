package pt.wisesafety.devdata;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import pt.wisesafety.shared.storage.StorageProperties;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.NoSuchBucketException;

/**
 * Creates the storage buckets in the local RustFS on startup — <b>only in the {@code dev}
 * profile</b>. In production the R2 buckets are created once by hand (see ADR 0009).
 */
@Component
@Profile("dev")
class DevStorageInitializer implements ApplicationRunner {

  private static final Logger log = LoggerFactory.getLogger(DevStorageInitializer.class);

  private final S3Client s3;
  private final StorageProperties properties;

  DevStorageInitializer(S3Client s3, StorageProperties properties) {
    this.s3 = s3;
    this.properties = properties;
  }

  @Override
  public void run(ApplicationArguments args) {
    createIfMissing(properties.buckets().videos());
    createIfMissing(properties.buckets().media());
  }

  private void createIfMissing(String bucket) {
    try {
      s3.headBucket(request -> request.bucket(bucket));
    } catch (NoSuchBucketException missing) {
      s3.createBucket(request -> request.bucket(bucket));
      log.info("Created storage bucket {}", bucket);
    }
  }
}
