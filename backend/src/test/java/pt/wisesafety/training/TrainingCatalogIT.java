package pt.wisesafety.training;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pt.wisesafety.support.IntegrationTest;

/**
 * The admin catalogue API (categories, modules, lessons) through security and the real database.
 */
class TrainingCatalogIT extends IntegrationTest {

  private static final String CATEGORIES = "/api/v1/admin/categories";
  private static final String MODULES = "/api/v1/admin/modules";
  private static final String LESSONS = "/api/v1/admin/lessons";

  private String admin;
  private String prefix;

  @BeforeEach
  void setUp() throws Exception {
    admin = newAdminBearer();
    prefix = "it-" + UUID.randomUUID().toString().substring(0, 8) + " ";
  }

  // --- security ---

  @Test
  void everyEndpointReturns401WithoutAToken() throws Exception {
    for (var request : everyEndpoint()) {
      mockMvc
          .perform(request)
          .andExpect(status().isUnauthorized())
          .andExpect(jsonPath("$.code").value("auth.unauthorized"));
    }
  }

  @Test
  void everyEndpointReturns403ForTrainees() throws Exception {
    String trainee = newUserBearer();
    for (var request : everyEndpoint()) {
      mockMvc
          .perform(request.header("Authorization", trainee))
          .andExpect(status().isForbidden())
          .andExpect(jsonPath("$.code").value("auth.forbidden"));
    }
  }

  private List<MockHttpServletRequestBuilder> everyEndpoint() {
    String id = UUID.randomUUID().toString();
    return List.of(
        get(CATEGORIES),
        post(CATEGORIES),
        get(CATEGORIES + "/" + id),
        put(CATEGORIES + "/" + id),
        delete(CATEGORIES + "/" + id),
        get(MODULES),
        post(MODULES),
        get(MODULES + "/" + id),
        put(MODULES + "/" + id),
        delete(MODULES + "/" + id),
        post(MODULES + "/" + id + "/lessons"),
        put(MODULES + "/" + id + "/lesson-order"),
        put(LESSONS + "/" + id),
        delete(LESSONS + "/" + id));
  }

  // --- categories ---

  @Test
  void aCategoryKeepsItsModulesInTheOrderGiven() throws Exception {
    UUID first = createModule("First");
    UUID second = createModule("Second");

    UUID category = createCategory("Fire", List.of(second, first));

    mockMvc
        .perform(get(CATEGORIES + "/" + category).header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.moduleIds[0]").value(second.toString()))
        .andExpect(jsonPath("$.moduleIds[1]").value(first.toString()))
        .andExpect(jsonPath("$.status").value("DRAFT"));
  }

  @Test
  void aModuleCanBelongToSeveralCategories() throws Exception {
    UUID shared = createModule("Evacuation");
    UUID fire = createCategory("Fire", List.of(shared));
    UUID events = createCategory("Events", List.of(shared));

    String body =
        mockMvc
            .perform(get(MODULES + "/" + shared).header("Authorization", admin))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(JsonPath.<List<String>>read(body, "$.categoryIds"))
        .containsExactlyInAnyOrder(fire.toString(), events.toString());
  }

  @Test
  void updatingACategoryChangesItsModulesAndOrder() throws Exception {
    UUID first = createModule("First");
    UUID second = createModule("Second");
    UUID category = createCategory("Fire", List.of(first));

    putCategory(category, "Fire (new)", List.of(second, first), 0, "PUBLISHED")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "Fire (new)"))
        .andExpect(jsonPath("$.status").value("PUBLISHED"))
        .andExpect(jsonPath("$.moduleIds[0]").value(second.toString()))
        .andExpect(jsonPath("$.moduleIds[1]").value(first.toString()));
  }

  @Test
  void updatingACategoryWithAStaleVersionIsAConflict() throws Exception {
    UUID category = createCategory("Fire", List.of());
    putCategory(category, "Once", List.of(), 0, "DRAFT").andExpect(status().isOk());

    putCategory(category, "Twice", List.of(), 0, "DRAFT").andExpect(status().isConflict());
  }

  @Test
  void aCategoryRefusesUnknownAndRepeatedModules() throws Exception {
    UUID module = createModule("One");

    postCategory("Unknown", List.of(UUID.randomUUID()))
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("category.unknownModule"));
    postCategory("Repeated", List.of(module, module))
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("category.duplicateModules"));
  }

  @Test
  void aCategoryValidatesItsInput() throws Exception {
    mockMvc
        .perform(
            post(CATEGORIES)
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\": \"\", \"icon\": \"FIRE\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("validation.failed"));
  }

  @Test
  void deletingACategoryKeepsItsModules() throws Exception {
    UUID module = createModule("Stays");
    UUID category = createCategory("Goes", List.of(module));

    mockMvc
        .perform(delete(CATEGORIES + "/" + category).header("Authorization", admin))
        .andExpect(status().isNoContent());

    mockMvc
        .perform(get(CATEGORIES + "/" + category).header("Authorization", admin))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("category.notFound"));
    mockMvc
        .perform(get(MODULES + "/" + module).header("Authorization", admin))
        .andExpect(status().isOk());
  }

  @Test
  void theCategoryListFiltersByStatusAndTitle() throws Exception {
    postCategoryWithStatus("Visible", "PUBLISHED").andExpect(status().isCreated());
    postCategoryWithStatus("Hidden", "DRAFT").andExpect(status().isCreated());

    mockMvc
        .perform(get(CATEGORIES).param("q", prefix).header("Authorization", admin))
        .andExpect(jsonPath("$.totalElements").value(2));
    mockMvc
        .perform(
            get(CATEGORIES)
                .param("q", prefix)
                .param("status", "PUBLISHED")
                .header("Authorization", admin))
        .andExpect(jsonPath("$.totalElements").value(1))
        .andExpect(jsonPath("$.content[0].title").value(prefix + "Visible"));
  }

  @Test
  void swappingAndShrinkingACategorysModulesWorks() throws Exception {
    UUID a = createModule("A");
    UUID b = createModule("B");
    UUID c = createModule("C");
    UUID category = createCategory("Swap", List.of(a, b, c));

    putCategory(category, "Swap", List.of(c, b, a), 0, "DRAFT")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.moduleIds[0]").value(c.toString()))
        .andExpect(jsonPath("$.moduleIds[2]").value(a.toString()));
    putCategory(category, "Swap", List.of(c), 1, "DRAFT")
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.moduleIds.length()").value(1))
        .andExpect(jsonPath("$.version").value(2));
  }

  @Test
  void changingOnlyTheModulesStillBumpsTheCategoryVersion() throws Exception {
    UUID module = createModule("Only");
    UUID category = createCategory("Version", List.of());

    mockMvc
        .perform(
            put(CATEGORIES + "/" + category)
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"title": "%s", "description": "About it", "icon": "FIRE", "status": "DRAFT",
                     "moduleIds": ["%s"], "version": 0}
                    """
                        .formatted(prefix + "Version", module)))
        .andExpect(jsonPath("$.version").value(1));
  }

  @Test
  void reorderRefusesRepeatedForeignAndStaleInput() throws Exception {
    UUID module = createModule("Strict order");
    UUID one = createLesson(module, "One");
    UUID two = createLesson(module, "Two");
    UUID other = createLesson(createModule("Elsewhere"), "Foreign");
    long version = versionOf(module);

    reorder(module, version, one, one)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("module.invalidLessonOrder"));
    reorder(module, version, one, other)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("module.invalidLessonOrder"));
    reorder(UUID.randomUUID(), 0, one, two).andExpect(status().isNotFound());

    reorder(module, version, two, one).andExpect(status().isOk());
    reorder(module, version, one, two)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("resource.stale"));
  }

  @Test
  void theBodiesOfModulesLessonsAndOrderAreValidated() throws Exception {
    UUID module = createModule("Validated");
    for (var request :
        List.of(
            post(MODULES).content("{\"title\": \"\", \"description\": \"x\"}"),
            post(MODULES + "/" + module + "/lessons")
                .content("{\"title\": \"\", \"description\": \"x\"}"),
            put(MODULES + "/" + module + "/lesson-order").content("{\"version\": 0}"))) {
      mockMvc
          .perform(request.header("Authorization", admin).contentType(MediaType.APPLICATION_JSON))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.code").value("validation.failed"));
    }
  }

  // --- modules ---

  @Test
  void theModuleListShowsLessonsAndCategoriesAndFiltersByTitle() throws Exception {
    UUID module = createModule("Listed");
    createModule("Other");
    UUID lesson = createLesson(module, "Inside");
    UUID category = createCategory("Uses it", List.of(module));

    mockMvc
        .perform(get(MODULES).param("q", prefix + "Listed").header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(1))
        .andExpect(jsonPath("$.content[0].lessons[0].id").value(lesson.toString()))
        .andExpect(jsonPath("$.content[0].categoryIds[0]").value(category.toString()));
    mockMvc
        .perform(get(MODULES).param("q", prefix).header("Authorization", admin))
        .andExpect(jsonPath("$.totalElements").value(2));
  }

  @Test
  void aModuleCanBeEdited() throws Exception {
    UUID module = createModule("Before");

    putModule(module, "After", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "After"));
  }

  @Test
  void aModuleInUseCannotBeDeleted() throws Exception {
    UUID module = createModule("Busy");
    createCategory("Uses it", List.of(module));

    mockMvc
        .perform(delete(MODULES + "/" + module).header("Authorization", admin))
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("module.inUse"));
  }

  @Test
  void deletingAModuleDeletesItsLessons() throws Exception {
    UUID module = createModule("Temporary");
    UUID lesson = createLesson(module, "Gone soon");

    mockMvc
        .perform(delete(MODULES + "/" + module).header("Authorization", admin))
        .andExpect(status().isNoContent());

    putLesson(lesson, "Late edit", 0).andExpect(status().isNotFound());
  }

  @Test
  void updatingAModuleWithAStaleVersionIsAConflict() throws Exception {
    UUID module = createModule("Versions");

    putModule(module, "Once", 0).andExpect(status().isOk());
    putModule(module, "Twice", 0).andExpect(status().isConflict());
  }

  @Test
  void unknownModulesAndLessonsAreNotFound() throws Exception {
    String unknown = UUID.randomUUID().toString();
    mockMvc
        .perform(get(MODULES + "/" + unknown).header("Authorization", admin))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("module.notFound"));
    mockMvc
        .perform(
            post(MODULES + "/" + unknown + "/lessons")
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\": \"x\", \"description\": \"\"}"))
        .andExpect(status().isNotFound());
    mockMvc
        .perform(delete(LESSONS + "/" + unknown).header("Authorization", admin))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("lesson.notFound"));
  }

  // --- lessons ---

  @Test
  void lessonsAreAddedAtTheEndAndCanBeReordered() throws Exception {
    UUID module = createModule("Lessons");
    UUID one = createLesson(module, "One");
    UUID two = createLesson(module, "Two");
    UUID three = createLesson(module, "Three");

    reorder(module, versionOf(module), three, one, two)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].id").value(three.toString()))
        .andExpect(jsonPath("$[2].id").value(two.toString()));

    mockMvc
        .perform(get(MODULES + "/" + module).header("Authorization", admin))
        .andExpect(jsonPath("$.lessons[0].id").value(three.toString()))
        .andExpect(jsonPath("$.lessons[0].position").value(0))
        .andExpect(jsonPath("$.lessons[1].id").value(one.toString()))
        .andExpect(jsonPath("$.lessons[2].id").value(two.toString()));
  }

  @Test
  void theLessonOrderMustListEveryLessonOnce() throws Exception {
    UUID module = createModule("Strict");
    UUID one = createLesson(module, "One");
    createLesson(module, "Two");

    reorder(module, versionOf(module), one)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("module.invalidLessonOrder"));
  }

  @Test
  void deletingALessonClosesTheGapInTheOrder() throws Exception {
    UUID module = createModule("Gaps");
    UUID one = createLesson(module, "One");
    UUID two = createLesson(module, "Two");
    UUID three = createLesson(module, "Three");

    mockMvc
        .perform(delete(LESSONS + "/" + two).header("Authorization", admin))
        .andExpect(status().isNoContent());

    mockMvc
        .perform(get(MODULES + "/" + module).header("Authorization", admin))
        .andExpect(jsonPath("$.lessons.length()").value(2))
        .andExpect(jsonPath("$.lessons[0].id").value(one.toString()))
        .andExpect(jsonPath("$.lessons[1].id").value(three.toString()))
        .andExpect(jsonPath("$.lessons[1].position").value(1));
  }

  @Test
  void aLessonCanBeEdited() throws Exception {
    UUID module = createModule("Editing");
    UUID lesson = createLesson(module, "Before");

    putLesson(lesson, "After", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "After"))
        .andExpect(jsonPath("$.durationSeconds").isEmpty());
    putLesson(lesson, "Stale", 0).andExpect(status().isConflict());
  }

  // --- helpers ---

  private ResultActions postCategory(String title, List<UUID> moduleIds) throws Exception {
    return postCategoryJson(title, "DRAFT", moduleIds);
  }

  private ResultActions postCategoryWithStatus(String title, String status) throws Exception {
    return postCategoryJson(title, status, List.of());
  }

  private ResultActions postCategoryJson(String title, String status, List<UUID> moduleIds)
      throws Exception {
    return mockMvc.perform(
        post(CATEGORIES)
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"title": "%s", "description": "About it", "icon": "FIRE", "status": "%s",
                 "moduleIds": %s}
                """
                    .formatted(prefix + title, status, jsonIds(moduleIds))));
  }

  private UUID createCategory(String title, List<UUID> moduleIds) throws Exception {
    return idOf(postCategory(title, moduleIds).andExpect(status().isCreated()));
  }

  private ResultActions putCategory(
      UUID id, String title, List<UUID> moduleIds, long version, String status) throws Exception {
    return mockMvc.perform(
        put(CATEGORIES + "/" + id)
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"title": "%s", "description": "About it", "icon": "EVENTS", "status": "%s",
                 "moduleIds": %s, "version": %d}
                """
                    .formatted(prefix + title, status, jsonIds(moduleIds), version)));
  }

  private UUID createModule(String title) throws Exception {
    return idOf(
        mockMvc
            .perform(
                post(MODULES)
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        "{\"title\": \"%s\", \"description\": \"About it\"}"
                            .formatted(prefix + title)))
            .andExpect(status().isCreated()));
  }

  private ResultActions putModule(UUID id, String title, long version) throws Exception {
    return mockMvc.perform(
        put(MODULES + "/" + id)
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"title\": \"%s\", \"description\": \"About it\", \"version\": %d}"
                    .formatted(prefix + title, version)));
  }

  private UUID createLesson(UUID moduleId, String title) throws Exception {
    return idOf(
        mockMvc
            .perform(
                post(MODULES + "/" + moduleId + "/lessons")
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        "{\"title\": \"%s\", \"description\": \"About it\"}"
                            .formatted(prefix + title)))
            .andExpect(status().isCreated()));
  }

  private ResultActions putLesson(UUID id, String title, long version) throws Exception {
    return mockMvc.perform(
        put(LESSONS + "/" + id)
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"title\": \"%s\", \"description\": \"About it\", \"version\": %d}"
                    .formatted(prefix + title, version)));
  }

  private ResultActions reorder(UUID module, long version, UUID... lessonIds) throws Exception {
    return mockMvc.perform(
        put(MODULES + "/" + module + "/lesson-order")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"lessonIds\": %s, \"version\": %d}"
                    .formatted(jsonIds(List.of(lessonIds)), version)));
  }

  private long versionOf(UUID module) throws Exception {
    String body =
        mockMvc
            .perform(get(MODULES + "/" + module).header("Authorization", admin))
            .andReturn()
            .getResponse()
            .getContentAsString();
    return ((Number) JsonPath.read(body, "$.version")).longValue();
  }

  private static String jsonIds(List<UUID> ids) {
    return ids.stream().map(id -> "\"" + id + "\"").toList().toString();
  }

  private static UUID idOf(ResultActions result) throws Exception {
    String body = result.andReturn().getResponse().getContentAsString();
    return UUID.fromString(JsonPath.read(body, "$.id"));
  }
}
