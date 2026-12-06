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
import pt.wisesafety.training.dto.CategoryResponse;
import pt.wisesafety.training.dto.CreateCategoryRequest;
import pt.wisesafety.training.dto.UpdateCategoryRequest;

/** HTTP layer only. Admin-only (see SecurityConfig). */
@Tag(name = "Training categories (admin)")
@RestController
@RequestMapping("/api/v1/admin/categories")
class CategoryController {

  private final CategoryService service;

  CategoryController(CategoryService service) {
    this.service = service;
  }

  @Operation(operationId = "listCategories", summary = "List training categories")
  @ApiResponse(responseCode = "200", description = "A page of categories")
  @ApiResponse(responseCode = "403", description = "Not an admin")
  @GetMapping
  PageResponse<CategoryResponse> list(
      @Parameter(description = "Filter by status") @RequestParam(required = false)
          @Nullable CategoryStatus status,
      @Parameter(description = "Search text in the title") @RequestParam(required = false)
          @Nullable String q,
      @ParameterObject @PageableDefault(size = 20, sort = "title", direction = Sort.Direction.ASC)
          Pageable pageable) {
    return service.list(status, q, pageable);
  }

  @Operation(operationId = "getCategory", summary = "Get one category")
  @ApiResponse(responseCode = "200", description = "The category")
  @ApiResponse(responseCode = "404", description = "Not found")
  @GetMapping("/{id}")
  CategoryResponse get(@PathVariable UUID id) {
    return service.get(id);
  }

  @Operation(operationId = "createCategory", summary = "Create a category")
  @ApiResponse(responseCode = "201", description = "Created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "422", description = "Unknown or repeated module")
  @PostMapping
  ResponseEntity<CategoryResponse> create(@Valid @RequestBody CreateCategoryRequest request) {
    CategoryResponse created = service.create(request);
    return ResponseEntity.created(URI.create("/api/v1/admin/categories/" + created.id()))
        .body(created);
  }

  @Operation(operationId = "updateCategory", summary = "Update a category and its module order")
  @ApiResponse(responseCode = "200", description = "Updated")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "404", description = "Not found")
  @ApiResponse(responseCode = "409", description = "Stale version")
  @ApiResponse(responseCode = "422", description = "Unknown or repeated module")
  @PutMapping("/{id}")
  CategoryResponse update(
      @PathVariable UUID id, @Valid @RequestBody UpdateCategoryRequest request) {
    return service.update(id, request);
  }

  @Operation(operationId = "deleteCategory", summary = "Delete a category (its modules stay)")
  @ApiResponse(responseCode = "204", description = "Deleted")
  @ApiResponse(responseCode = "404", description = "Not found")
  @DeleteMapping("/{id}")
  ResponseEntity<Void> delete(@PathVariable UUID id) {
    service.delete(id);
    return ResponseEntity.noContent().build();
  }
}
