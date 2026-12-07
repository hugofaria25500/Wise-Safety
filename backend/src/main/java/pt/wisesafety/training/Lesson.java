package pt.wisesafety.training;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import pt.wisesafety.shared.persistence.BaseEntity;

/** One video lesson of a module. The video itself is attached in a later feature. */
@Entity
@Table(name = "training_lessons")
class Lesson extends BaseEntity {

  @Column(name = "module_id", nullable = false, updatable = false)
  private UUID moduleId;

  @Column(nullable = false)
  private int position;

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 2000)
  private String description;

  @Column(name = "duration_seconds")
  private @Nullable Integer durationSeconds;

  @Column(name = "video_key", length = 200)
  private @Nullable String videoKey;

  @Column(name = "video_size_bytes")
  private @Nullable Long videoSizeBytes;

  protected Lesson() {
    // for JPA
  }

  Lesson(UUID moduleId, int position, String title, String description) {
    this.moduleId = moduleId;
    this.position = position;
    update(title, description);
  }

  final void update(String title, String description) {
    this.title = title;
    this.description = description;
  }

  /** Points the lesson at an uploaded video. */
  void attachVideo(String key, long sizeBytes, int durationSeconds) {
    this.videoKey = key;
    this.videoSizeBytes = sizeBytes;
    this.durationSeconds = durationSeconds;
  }

  void removeVideo() {
    this.videoKey = null;
    this.videoSizeBytes = null;
    this.durationSeconds = null;
  }

  void moveTo(int newPosition) {
    this.position = newPosition;
  }

  UUID getModuleId() {
    return moduleId;
  }

  int getPosition() {
    return position;
  }

  String getTitle() {
    return title;
  }

  String getDescription() {
    return description;
  }

  @Nullable String getVideoKey() {
    return videoKey;
  }

  @Nullable Long getVideoSizeBytes() {
    return videoSizeBytes;
  }

  @Nullable Integer getDurationSeconds() {
    return durationSeconds;
  }
}
