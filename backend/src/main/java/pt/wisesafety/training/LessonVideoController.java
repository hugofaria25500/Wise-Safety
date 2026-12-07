package pt.wisesafety.training;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pt.wisesafety.training.dto.CompleteVideoUploadRequest;
import pt.wisesafety.training.dto.LessonResponse;
import pt.wisesafety.training.dto.StartVideoUploadRequest;
import pt.wisesafety.training.dto.VideoUploadResponse;

/** HTTP layer only: the video of a lesson. Admin-only (see SecurityConfig). */
@Tag(name = "Lesson videos (admin)")
@RestController
@RequestMapping("/api/v1/admin/lessons/{lessonId}")
class LessonVideoController {

  private final LessonVideoService service;

  LessonVideoController(LessonVideoService service) {
    this.service = service;
  }

  @Operation(
      operationId = "startVideoUpload",
      summary = "Get a URL to upload the lesson's MP4 video to")
  @ApiResponse(responseCode = "200", description = "Where and how to send the file")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Lesson not found")
  @ApiResponse(responseCode = "422", description = "Not an MP4, or too large")
  @PostMapping("/video-upload")
  VideoUploadResponse start(
      @PathVariable UUID lessonId, @Valid @RequestBody StartVideoUploadRequest request) {
    return service.start(lessonId, request);
  }

  @Operation(
      operationId = "completeVideoUpload",
      summary = "Attach the uploaded video to the lesson")
  @ApiResponse(responseCode = "200", description = "The lesson with its video")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Lesson not found")
  @ApiResponse(responseCode = "422", description = "The file was not uploaded")
  @PostMapping("/video-upload/complete")
  LessonResponse complete(
      @PathVariable UUID lessonId, @Valid @RequestBody CompleteVideoUploadRequest request) {
    return service.complete(lessonId, request);
  }

  @Operation(operationId = "removeVideo", summary = "Remove the lesson's video")
  @ApiResponse(responseCode = "200", description = "The lesson without a video")
  @ApiResponse(responseCode = "404", description = "Lesson not found")
  @DeleteMapping("/video")
  LessonResponse remove(@PathVariable UUID lessonId) {
    return service.remove(lessonId);
  }
}
