package pt.wisesafety.training.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

/**
 * @param key the key returned when the upload started
 * @param durationSeconds length of the video, read by the browser from the file
 */
public record CompleteVideoUploadRequest(
    @NotBlank(message = "lesson.video.key.required") String key,
    @NotNull(message = "lesson.video.duration.required")
        @Positive(message = "lesson.video.duration.required")
        @Max(value = 86_400, message = "lesson.video.duration.tooLong")
        Integer durationSeconds) {}
