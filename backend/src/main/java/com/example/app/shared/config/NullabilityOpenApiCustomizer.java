package com.example.app.shared.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.media.Schema;
import java.lang.reflect.RecordComponent;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.core.type.filter.AssignableTypeFilter;
import org.springframework.stereotype.Component;
import org.springframework.util.ClassUtils;

/**
 * Makes the OpenAPI contract follow the Java nullability rule: every field of a DTO record is
 * <b>required and non-null</b> unless the component is annotated {@code @Nullable}.
 *
 * <p>Without this, every response field would be optional in the generated TypeScript types ({@code
 * name?: string}), forcing useless null checks in the frontend.
 */
@Component
class NullabilityOpenApiCustomizer implements OpenApiCustomizer {

  private static final String BASE_PACKAGE = "com.example.app";

  private final Map<String, Class<?>> recordsBySchemaName = scanRecords();

  @Override
  public void customise(OpenAPI openApi) {
    if (openApi.getComponents() == null || openApi.getComponents().getSchemas() == null) {
      return;
    }
    openApi.getComponents().getSchemas().forEach(this::applyNullability);
  }

  @SuppressWarnings({"rawtypes", "unchecked"})
  private void applyNullability(String schemaName, Schema schema) {
    Class<?> type = resolve(schemaName);
    Map<String, Schema> properties = schema.getProperties();
    if (type == null || properties == null) {
      return;
    }
    List<String> required = new ArrayList<>();
    for (RecordComponent component : type.getRecordComponents()) {
      Schema property = properties.get(component.getName());
      if (property == null) {
        continue;
      }
      if (component.getAnnotatedType().isAnnotationPresent(Nullable.class)) {
        // OpenAPI 3.1: nullable is expressed as an extra "null" type.
        property.setTypes(
            new LinkedHashSet<>(property.getTypes() == null ? Set.of() : property.getTypes()));
        property.addType("null");
      } else {
        required.add(component.getName());
      }
    }
    schema.setRequired(required.isEmpty() ? null : required);
  }

  /**
   * Generic types are named by concatenation, e.g. PageResponse<ProjectResponse> →
   * PageResponseProjectResponse.
   */
  private @Nullable Class<?> resolve(String schemaName) {
    Class<?> exact = recordsBySchemaName.get(schemaName);
    if (exact != null) {
      return exact;
    }
    return recordsBySchemaName.entrySet().stream()
        .filter(entry ->
            schemaName.startsWith(entry.getKey())
                && entry.getValue().getTypeParameters().length > 0)
        .map(Map.Entry::getValue)
        .findFirst()
        .orElse(null);
  }

  private static Map<String, Class<?>> scanRecords() {
    ClassPathScanningCandidateComponentProvider scanner =
        new ClassPathScanningCandidateComponentProvider(false);
    scanner.addIncludeFilter(new AssignableTypeFilter(Record.class));
    Map<String, Class<?>> records = new HashMap<>();
    for (BeanDefinition candidate : scanner.findCandidateComponents(BASE_PACKAGE)) {
      Class<?> type =
          ClassUtils.resolveClassName(
              String.valueOf(candidate.getBeanClassName()), ClassUtils.getDefaultClassLoader());
      records.put(type.getSimpleName(), type);
    }
    return records;
  }
}
