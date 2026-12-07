package pt.wisesafety.training;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pt.wisesafety.shared.security.CurrentUserId;
import pt.wisesafety.training.dto.PlaybackResponse;
import pt.wisesafety.training.dto.TraineeCatalogResponse;

/** HTTP layer only: what a signed-in user can watch, and their progress. */
@Tag(name = "Training")
@RestController
@RequestMapping("/api/v1/training")
class TrainingController {

  private final TraineeTrainingService service;

  TrainingController(TraineeTrainingService service) {
    this.service = service;
  }

  @Operation(
      operationId = "getTrainingCatalog",
      summary = "The published training with the signed-in user's progress")
  @ApiResponse(
      responseCode = "200",
      description = "Categories, modules, lessons and finished lessons")
  @GetMapping("/catalog")
  TraineeCatalogResponse catalog(@CurrentUserId UUID userId) {
    return service.catalog(userId);
  }

  @Operation(
      operationId = "getLessonPlayback",
      summary = "A temporary link to stream the lesson's video")
  @ApiResponse(responseCode = "200", description = "The link and when it expires")
  @ApiResponse(responseCode = "404", description = "No such lesson, or it has no video yet")
  @GetMapping("/lessons/{lessonId}/playback")
  PlaybackResponse playback(@PathVariable UUID lessonId) {
    return service.playback(lessonId);
  }

  @Operation(operationId = "completeLesson", summary = "Mark the lesson as finished")
  @ApiResponse(responseCode = "204", description = "Marked (also when it already was)")
  @ApiResponse(responseCode = "404", description = "No such lesson, or it has no video yet")
  @PutMapping("/lessons/{lessonId}/completion")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void complete(@PathVariable UUID lessonId, @CurrentUserId UUID userId) {
    service.complete(userId, lessonId);
  }
}
