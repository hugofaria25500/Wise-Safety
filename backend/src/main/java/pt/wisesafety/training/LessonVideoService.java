package pt.wisesafety.training;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import pt.wisesafety.shared.error.BusinessRuleException;
import pt.wisesafety.training.dto.CompleteVideoUploadRequest;
import pt.wisesafety.training.dto.LessonResponse;
import pt.wisesafety.training.dto.StartVideoUploadRequest;
import pt.wisesafety.training.dto.VideoUploadResponse;

/**
 * Attaching a video to a lesson: start (get an upload URL), the browser sends the file straight to
 * the storage, then complete (the server checks the file arrived and attaches it).
 */
@Service
class LessonVideoService {

  private static final String MP4 = "video/mp4";

  private final LessonRepository lessons;
  private final VideoStorage storage;
  private final TrainingProperties properties;
  private final Clock clock;
  private final TransactionTemplate transaction;

  LessonVideoService(
      LessonRepository lessons,
      VideoStorage storage,
      TrainingProperties properties,
      Clock clock,
      PlatformTransactionManager transactionManager) {
    this.lessons = lessons;
    this.storage = storage;
    this.properties = properties;
    this.clock = clock;
    this.transaction = new TransactionTemplate(transactionManager);
  }

  /** Checks the file is acceptable and returns a one-use URL to send it to. */
  @Transactional(readOnly = true)
  public VideoUploadResponse start(UUID lessonId, StartVideoUploadRequest request) {
    find(lessonId);
    if (!MP4.equalsIgnoreCase(request.contentType())) {
      throw new BusinessRuleException("lesson.video.notMp4", "Only MP4 videos are accepted.");
    }
    if (request.sizeBytes() > properties.video().maxSize().toBytes()) {
      throw new BusinessRuleException("lesson.video.tooLarge", "The video is too large.");
    }
    // The server picks the key, so the file name the browser knows is never trusted.
    String key = keyPrefix(lessonId) + UUID.randomUUID() + ".mp4";
    var ttl = properties.video().uploadTtl();
    String url = storage.presignUpload(key, MP4, request.sizeBytes(), ttl);
    return new VideoUploadResponse(url, key, Instant.now(clock).plus(ttl));
  }

  /**
   * Attaches the uploaded file. A video the lesson already had is deleted. The storage is checked
   * before the transaction opens, so no database connection waits on the network.
   */
  public LessonResponse complete(UUID lessonId, CompleteVideoUploadRequest request) {
    if (!lessons.existsById(lessonId)) {
      throw new LessonNotFoundException();
    }
    if (!request.key().startsWith(keyPrefix(lessonId))) {
      throw notUploaded();
    }
    var stored = storage.inspect(request.key()).orElseThrow(this::notUploaded);
    if (stored.sizeBytes() > properties.video().maxSize().toBytes()
        || !MP4.equalsIgnoreCase(stored.contentType())) {
      // The signed upload should prevent this; if it did not, do not keep the file.
      storage.deleteAfterCommit(List.of(request.key()));
      throw notUploaded();
    }
    return transaction.execute(status -> attach(lessonId, request, stored.sizeBytes()));
  }

  private LessonResponse attach(UUID lessonId, CompleteVideoUploadRequest request, long size) {
    Lesson lesson = find(lessonId);
    String previous = lesson.getVideoKey();
    lesson.attachVideo(request.key(), size, request.durationSeconds());
    if (previous != null && !previous.equals(request.key())) {
      storage.deleteAfterCommit(List.of(previous));
    }
    return CatalogMapper.toResponse(lessons.saveAndFlush(lesson));
  }

  private BusinessRuleException notUploaded() {
    return new BusinessRuleException("lesson.video.notUploaded", "The video was not uploaded.");
  }

  @Transactional
  public LessonResponse remove(UUID lessonId) {
    Lesson lesson = find(lessonId);
    String previous = lesson.getVideoKey();
    lesson.removeVideo();
    if (previous != null) {
      storage.deleteAfterCommit(List.of(previous));
    }
    return CatalogMapper.toResponse(lessons.saveAndFlush(lesson));
  }

  private static String keyPrefix(UUID lessonId) {
    return "lessons/" + lessonId + "/";
  }

  private Lesson find(UUID id) {
    return lessons.findById(id).orElseThrow(LessonNotFoundException::new);
  }
}
