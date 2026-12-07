package pt.wisesafety.training;

import java.time.Duration;
import java.util.Collection;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import pt.wisesafety.shared.storage.StorageProperties;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

/** The lesson videos in the private storage bucket. Browsers only ever get presigned URLs. */
@Component
class VideoStorage {

  private static final Logger log = LoggerFactory.getLogger(VideoStorage.class);

  private final S3Client s3;
  private final S3Presigner presigner;
  private final String bucket;

  VideoStorage(S3Client s3, S3Presigner presigner, StorageProperties properties) {
    this.s3 = s3;
    this.presigner = presigner;
    this.bucket = properties.buckets().videos();
  }

  /** A URL the browser can PUT the file to. The signature fixes the type and the exact size. */
  String presignUpload(String key, String contentType, long sizeBytes, Duration ttl) {
    return presigner
        .presignPutObject(request ->
            request
                .signatureDuration(ttl)
                .putObjectRequest(put ->
                    put.bucket(bucket).key(key).contentType(contentType).contentLength(sizeBytes)))
        .url()
        .toString();
  }

  /** A URL the player streams the video from. Supports range requests, so seeking works. */
  String presignPlayback(String key, Duration ttl) {
    return presigner
        .presignGetObject(request ->
            request.signatureDuration(ttl).getObjectRequest(get -> get.bucket(bucket).key(key)))
        .url()
        .toString();
  }

  /** What is stored under the key. */
  record StoredVideo(long sizeBytes, String contentType) {}

  /** The stored object, or empty when nothing was uploaded under this key. */
  Optional<StoredVideo> inspect(String key) {
    try {
      var head = s3.headObject(request -> request.bucket(bucket).key(key));
      return Optional.of(new StoredVideo(head.contentLength(), head.contentType()));
    } catch (NoSuchKeyException missing) {
      return Optional.empty();
    }
  }

  /**
   * Deletes the objects once the surrounding transaction has committed, so a rollback never leaves
   * a lesson pointing at a missing file. A failed delete is logged, not fatal: the lesson is
   * already gone and a stray file costs only storage.
   */
  void deleteAfterCommit(Collection<String> keys) {
    if (keys.isEmpty()) {
      return;
    }
    if (!TransactionSynchronizationManager.isSynchronizationActive()) {
      deleteNow(keys);
      return;
    }
    TransactionSynchronizationManager.registerSynchronization(
        new TransactionSynchronization() {
          @Override
          public void afterCommit() {
            deleteNow(keys);
          }
        });
  }

  private void deleteNow(Collection<String> keys) {
    for (String key : keys) {
      try {
        s3.deleteObject(request -> request.bucket(bucket).key(key));
      } catch (RuntimeException e) {
        log.warn("Could not delete video {}", key, e);
      }
    }
  }
}
