package pt.wisesafety.training;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

/** Training settings under {@code app.training.*}. */
@Validated
@ConfigurationProperties("app.training")
record TrainingProperties(@Valid @NotNull Video video) {

  /**
   * @param maxSize largest video file accepted
   * @param uploadTtl how long an upload link works
   * @param playbackTtl how long a playback link works (longer than a lesson, so it never expires
   *     mid-video)
   */
  record Video(
      @NotNull DataSize maxSize, @NotNull Duration uploadTtl, @NotNull Duration playbackTtl) {}
}
