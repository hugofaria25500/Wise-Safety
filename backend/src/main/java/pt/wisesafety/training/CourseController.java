package pt.wisesafety.training;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pt.wisesafety.shared.web.PageResponse;
import pt.wisesafety.training.dto.CourseResponse;
import pt.wisesafety.training.dto.CourseSummary;
import pt.wisesafety.training.dto.CreateCourseRequest;
import pt.wisesafety.training.dto.UpdateCourseRequest;

/** HTTP layer only. Admin-only (see SecurityConfig). */
@Tag(name = "Training courses (admin)")
@RestController
@RequestMapping("/api/v1/admin/courses")
class CourseController {

  private final CourseService service;

  CourseController(CourseService service) {
    this.service = service;
  }

  @Operation(operationId = "listCourses", summary = "List training courses with their size")
  @ApiResponse(responseCode = "200", description = "A page of courses")
  @ApiResponse(responseCode = "403", description = "Not an admin")
  @GetMapping
  PageResponse<CourseSummary> list(
      @Parameter(description = "Filter by status") @RequestParam(required = false)
          @Nullable CourseStatus status,
      @Parameter(description = "Search text in the title") @RequestParam(required = false)
          @Nullable String q,
      @ParameterObject @PageableDefault(size = 20, sort = "title", direction = Sort.Direction.ASC)
          Pageable pageable) {
    return service.list(status, q, pageable);
  }

  @Operation(
      operationId = "getCourse",
      summary = "Get one course with its modules and lessons, in order")
  @ApiResponse(responseCode = "200", description = "The course")
  @ApiResponse(responseCode = "404", description = "Not found")
  @GetMapping("/{id}")
  CourseResponse get(@PathVariable UUID id) {
    return service.get(id);
  }

  @Operation(operationId = "createCourse", summary = "Create a course")
  @ApiResponse(responseCode = "201", description = "Created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @PostMapping
  ResponseEntity<CourseResponse> create(@Valid @RequestBody CreateCourseRequest request) {
    CourseResponse created = service.create(request);
    return ResponseEntity.created(URI.create("/api/v1/admin/courses/" + created.id()))
        .body(created);
  }

  @Operation(operationId = "updateCourse", summary = "Update a course (not its modules)")
  @ApiResponse(responseCode = "200", description = "Updated")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "409", description = "Stale version")
  @PutMapping("/{id}")
  CourseResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateCourseRequest request) {
    return service.update(id, request);
  }

  @Operation(
      operationId = "deleteCourse",
      summary = "Delete a course with its modules, lessons and videos")
  @ApiResponse(responseCode = "204", description = "Deleted")
  @ApiResponse(responseCode = "404", description = "Not found")
  @DeleteMapping("/{id}")
  ResponseEntity<Void> delete(@PathVariable UUID id) {
    service.delete(id);
    return ResponseEntity.noContent().build();
  }
}
