package pt.wisesafety.training;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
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
import pt.wisesafety.training.dto.CreateLessonRequest;
import pt.wisesafety.training.dto.CreateModuleRequest;
import pt.wisesafety.training.dto.LessonOrderRequest;
import pt.wisesafety.training.dto.LessonResponse;
import pt.wisesafety.training.dto.ModuleResponse;
import pt.wisesafety.training.dto.UpdateLessonRequest;
import pt.wisesafety.training.dto.UpdateModuleRequest;

/** HTTP layer only: modules and their lessons. Admin-only (see SecurityConfig). */
@Tag(name = "Training modules and lessons (admin)")
@RestController
@RequestMapping("/api/v1/admin")
class ModuleController {

  private final ModuleService modules;
  private final LessonService lessons;

  ModuleController(ModuleService modules, LessonService lessons) {
    this.modules = modules;
    this.lessons = lessons;
  }

  @Operation(operationId = "listModules", summary = "List training modules with their lessons")
  @ApiResponse(responseCode = "200", description = "A page of modules")
  @ApiResponse(responseCode = "403", description = "Not an admin")
  @GetMapping("/modules")
  PageResponse<ModuleResponse> list(
      @Parameter(description = "Search text in the title") @RequestParam(required = false)
          @Nullable String q,
      @ParameterObject @PageableDefault(size = 20, sort = "title", direction = Sort.Direction.ASC)
          Pageable pageable) {
    return modules.list(q, pageable);
  }

  @Operation(operationId = "getModule", summary = "Get one module with its lessons")
  @ApiResponse(responseCode = "200", description = "The module")
  @ApiResponse(responseCode = "404", description = "Not found")
  @GetMapping("/modules/{id}")
  ModuleResponse get(@PathVariable UUID id) {
    return modules.get(id);
  }

  @Operation(operationId = "createModule", summary = "Create a module")
  @ApiResponse(responseCode = "201", description = "Created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @PostMapping("/modules")
  ResponseEntity<ModuleResponse> create(@Valid @RequestBody CreateModuleRequest request) {
    ModuleResponse created = modules.create(request);
    return ResponseEntity.created(URI.create("/api/v1/admin/modules/" + created.id()))
        .body(created);
  }

  @Operation(operationId = "updateModule", summary = "Update a module")
  @ApiResponse(responseCode = "200", description = "Updated")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "409", description = "Stale version")
  @PutMapping("/modules/{id}")
  ModuleResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateModuleRequest request) {
    return modules.update(id, request);
  }

  @Operation(operationId = "deleteModule", summary = "Delete a module and its lessons")
  @ApiResponse(responseCode = "204", description = "Deleted")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "422", description = "A category still includes the module")
  @DeleteMapping("/modules/{id}")
  ResponseEntity<Void> delete(@PathVariable UUID id) {
    modules.delete(id);
    return ResponseEntity.noContent().build();
  }

  @Operation(operationId = "createLesson", summary = "Add a lesson at the end of a module")
  @ApiResponse(responseCode = "201", description = "Created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Module not found")
  @PostMapping("/modules/{moduleId}/lessons")
  ResponseEntity<LessonResponse> createLesson(
      @PathVariable UUID moduleId, @Valid @RequestBody CreateLessonRequest request) {
    LessonResponse created = lessons.create(moduleId, request);
    return ResponseEntity.created(URI.create("/api/v1/admin/modules/" + moduleId)).body(created);
  }

  @Operation(operationId = "reorderLessons", summary = "Set the order of a module's lessons")
  @ApiResponse(responseCode = "200", description = "The lessons in their new order")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Module not found")
  @ApiResponse(responseCode = "409", description = "Stale version")
  @ApiResponse(responseCode = "422", description = "The list is not exactly the module's lessons")
  @PutMapping("/modules/{moduleId}/lesson-order")
  List<LessonResponse> reorderLessons(
      @PathVariable UUID moduleId, @Valid @RequestBody LessonOrderRequest request) {
    return lessons.reorder(moduleId, request);
  }

  @Operation(operationId = "updateLesson", summary = "Update a lesson")
  @ApiResponse(responseCode = "200", description = "Updated")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "409", description = "Stale version")
  @PutMapping("/lessons/{id}")
  LessonResponse updateLesson(
      @PathVariable UUID id, @Valid @RequestBody UpdateLessonRequest request) {
    return lessons.update(id, request);
  }

  @Operation(operationId = "deleteLesson", summary = "Delete a lesson")
  @ApiResponse(responseCode = "204", description = "Deleted")
  @ApiResponse(responseCode = "404", description = "Not found")
  @DeleteMapping("/lessons/{id}")
  ResponseEntity<Void> deleteLesson(@PathVariable UUID id) {
    lessons.delete(id);
    return ResponseEntity.noContent().build();
  }
}
