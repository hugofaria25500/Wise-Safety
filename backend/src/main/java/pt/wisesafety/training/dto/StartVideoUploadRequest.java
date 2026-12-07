package pt.wisesafety.training.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * @param contentType must be {@code video/mp4}
 * @param sizeBytes exact size of the file the browser will send
 */
public record StartVideoUploadRequest(
    @NotBlank(message = "lesson.video.contentType.required") String contentType,
    @NotNull(message = "lesson.video.size.required")
        @Positive(message = "lesson.video.size.required")
        Long sizeBytes) {}
