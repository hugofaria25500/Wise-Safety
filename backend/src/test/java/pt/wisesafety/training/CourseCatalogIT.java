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

/** The admin catalogue API (courses, modules, lessons) through security and the real database. */
class CourseCatalogIT extends IntegrationTest {

  private static final String COURSES = "/api/v1/admin/courses";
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
        get(COURSES),
        post(COURSES),
        get(COURSES + "/" + id),
        put(COURSES + "/" + id),
        delete(COURSES + "/" + id),
        post(COURSES + "/" + id + "/modules"),
        put(COURSES + "/" + id + "/module-order"),
        put(MODULES + "/" + id),
        delete(MODULES + "/" + id),
        post(MODULES + "/" + id + "/lessons"),
        put(MODULES + "/" + id + "/lesson-order"),
        put(LESSONS + "/" + id),
        delete(LESSONS + "/" + id));
  }

  // --- courses ---

  @Test
  void aNewCourseStartsWithoutModules() throws Exception {
    UUID course = createCourse("Fire", "DRAFT");

    getCourse(course)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "Fire"))
        .andExpect(jsonPath("$.status").value("DRAFT"))
        .andExpect(jsonPath("$.modules.length()").value(0));
  }

  @Test
  void aCourseCanBeEditedAndPublished() throws Exception {
    UUID course = createCourse("Before", "DRAFT");

    putCourse(course, "After", "PUBLISHED", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "After"))
        .andExpect(jsonPath("$.icon").value("EVENTS"))
        .andExpect(jsonPath("$.status").value("PUBLISHED"))
        .andExpect(jsonPath("$.version").value(1));
  }

  @Test
  void updatingACourseWithAStaleVersionIsAConflict() throws Exception {
    UUID course = createCourse("Versions", "DRAFT");
    putCourse(course, "Once", "DRAFT", 0).andExpect(status().isOk());

    putCourse(course, "Twice", "DRAFT", 0)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("resource.stale"));
  }

  @Test
  void aCourseValidatesItsInput() throws Exception {
    mockMvc
        .perform(
            post(COURSES)
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\": \"\", \"icon\": \"FIRE\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("validation.failed"));
  }

  @Test
  void theCourseListFiltersByStatusAndTitleAndCountsWhatIsInside() throws Exception {
    UUID visible = createCourse("Visible", "PUBLISHED");
    createCourse("Hidden", "DRAFT");
    UUID module = createModule(visible, "Module");
    createLesson(module, "One");
    createLesson(module, "Two");

    mockMvc
        .perform(get(COURSES).param("q", prefix).header("Authorization", admin))
        .andExpect(jsonPath("$.totalElements").value(2));
    mockMvc
        .perform(
            get(COURSES)
                .param("q", prefix)
                .param("status", "PUBLISHED")
                .header("Authorization", admin))
        .andExpect(jsonPath("$.totalElements").value(1))
        .andExpect(jsonPath("$.content[0].title").value(prefix + "Visible"))
        .andExpect(jsonPath("$.content[0].moduleCount").value(1))
        .andExpect(jsonPath("$.content[0].lessonCount").value(2))
        .andExpect(jsonPath("$.content[0].lessonsWithoutVideo").value(2));
  }

  @Test
  void deletingACourseDeletesItsModulesAndLessons() throws Exception {
    UUID course = createCourse("Goes", "DRAFT");
    UUID module = createModule(course, "Goes too");
    UUID lesson = createLesson(module, "And this");

    mockMvc
        .perform(delete(COURSES + "/" + course).header("Authorization", admin))
        .andExpect(status().isNoContent());

    getCourse(course)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("course.notFound"));
    putModule(module, "Late edit", 0)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("module.notFound"));
    putLesson(lesson, "Late edit", 0).andExpect(status().isNotFound());
  }

  @Test
  void unknownCoursesAreNotFound() throws Exception {
    UUID unknown = UUID.randomUUID();

    getCourse(unknown)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("course.notFound"));
    putCourse(unknown, "Nobody", "DRAFT", 0).andExpect(status().isNotFound());
    mockMvc
        .perform(delete(COURSES + "/" + unknown).header("Authorization", admin))
        .andExpect(status().isNotFound());
    postModule(unknown, "Orphan")
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("course.notFound"));
  }

  // --- modules ---

  @Test
  void modulesAreAddedAtTheEndOfTheirCourse() throws Exception {
    UUID course = createCourse("Order", "DRAFT");
    UUID first = createModule(course, "First");
    UUID second = createModule(course, "Second");

    getCourse(course)
        .andExpect(jsonPath("$.modules[0].id").value(first.toString()))
        .andExpect(jsonPath("$.modules[0].position").value(0))
        .andExpect(jsonPath("$.modules[0].courseId").value(course.toString()))
        .andExpect(jsonPath("$.modules[1].id").value(second.toString()))
        .andExpect(jsonPath("$.modules[1].position").value(1));
  }

  @Test
  void modulesCanBeReorderedWhichBumpsTheCourseVersion() throws Exception {
    UUID course = createCourse("Reorder", "DRAFT");
    UUID a = createModule(course, "A");
    UUID b = createModule(course, "B");
    UUID c = createModule(course, "C");

    reorderModules(course, 0, c, a, b)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].id").value(c.toString()))
        .andExpect(jsonPath("$[2].id").value(b.toString()));

    getCourse(course)
        .andExpect(jsonPath("$.modules[0].id").value(c.toString()))
        .andExpect(jsonPath("$.modules[0].position").value(0))
        .andExpect(jsonPath("$.modules[1].id").value(a.toString()))
        .andExpect(jsonPath("$.modules[2].id").value(b.toString()))
        .andExpect(jsonPath("$.version").value(1));
  }

  @Test
  void theModuleOrderMustListEveryModuleOfTheCourseOnce() throws Exception {
    UUID course = createCourse("Strict", "DRAFT");
    UUID one = createModule(course, "One");
    UUID two = createModule(course, "Two");
    UUID foreign = createModule(createCourse("Elsewhere", "DRAFT"), "Foreign");

    for (var ids : List.of(List.of(one, one), List.of(one), List.of(one, foreign))) {
      reorderModules(course, 0, ids.toArray(UUID[]::new))
          .andExpect(status().isUnprocessableContent())
          .andExpect(jsonPath("$.code").value("course.invalidModuleOrder"));
    }
    reorderModules(UUID.randomUUID(), 0, one, two).andExpect(status().isNotFound());

    reorderModules(course, 0, two, one).andExpect(status().isOk());
    reorderModules(course, 0, one, two)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("resource.stale"));
  }

  @Test
  void aModuleCanBeEdited() throws Exception {
    UUID module = createModule(createCourse("Course", "DRAFT"), "Before");

    putModule(module, "After", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "After"));
    putModule(module, "Stale", 0).andExpect(status().isConflict());
  }

  @Test
  void deletingAModuleDeletesItsLessonsAndClosesTheGap() throws Exception {
    UUID course = createCourse("Gaps", "DRAFT");
    UUID first = createModule(course, "First");
    UUID middle = createModule(course, "Middle");
    UUID last = createModule(course, "Last");
    UUID lesson = createLesson(middle, "Gone soon");

    mockMvc
        .perform(delete(MODULES + "/" + middle).header("Authorization", admin))
        .andExpect(status().isNoContent());

    putLesson(lesson, "Late edit", 0).andExpect(status().isNotFound());
    getCourse(course)
        .andExpect(jsonPath("$.modules.length()").value(2))
        .andExpect(jsonPath("$.modules[0].id").value(first.toString()))
        .andExpect(jsonPath("$.modules[1].id").value(last.toString()))
        .andExpect(jsonPath("$.modules[1].position").value(1));
  }

  @Test
  void unknownModulesAndLessonsAreNotFound() throws Exception {
    UUID unknown = UUID.randomUUID();
    putModule(unknown, "Nobody", 0)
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

  @Test
  void theBodiesOfModulesLessonsAndOrdersAreValidated() throws Exception {
    UUID course = createCourse("Validated", "DRAFT");
    UUID module = createModule(course, "Validated");
    for (var request :
        List.of(
            post(COURSES + "/" + course + "/modules")
                .content("{\"title\": \"\", \"description\": \"x\"}"),
            put(COURSES + "/" + course + "/module-order").content("{\"version\": 0}"),
            post(MODULES + "/" + module + "/lessons")
                .content("{\"title\": \"\", \"description\": \"x\"}"),
            put(MODULES + "/" + module + "/lesson-order").content("{\"version\": 0}"))) {
      mockMvc
          .perform(request.header("Authorization", admin).contentType(MediaType.APPLICATION_JSON))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.code").value("validation.failed"));
    }
  }

  // --- lessons ---

  @Test
  void lessonsAreAddedAtTheEndAndCanBeReordered() throws Exception {
    UUID course = createCourse("Lessons", "DRAFT");
    UUID module = createModule(course, "Lessons");
    UUID one = createLesson(module, "One");
    UUID two = createLesson(module, "Two");
    UUID three = createLesson(module, "Three");

    reorderLessons(module, 0, three, one, two)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].id").value(three.toString()))
        .andExpect(jsonPath("$[2].id").value(two.toString()));

    getCourse(course)
        .andExpect(jsonPath("$.modules[0].lessons[0].id").value(three.toString()))
        .andExpect(jsonPath("$.modules[0].lessons[0].position").value(0))
        .andExpect(jsonPath("$.modules[0].lessons[1].id").value(one.toString()))
        .andExpect(jsonPath("$.modules[0].lessons[2].id").value(two.toString()))
        .andExpect(jsonPath("$.modules[0].version").value(1));
  }

  @Test
  void theLessonOrderRefusesRepeatedForeignMissingAndStaleInput() throws Exception {
    UUID course = createCourse("Strict lessons", "DRAFT");
    UUID module = createModule(course, "Strict order");
    UUID one = createLesson(module, "One");
    UUID two = createLesson(module, "Two");
    UUID foreign = createLesson(createModule(course, "Elsewhere"), "Foreign");

    for (var ids : List.of(List.of(one, one), List.of(one), List.of(one, foreign))) {
      reorderLessons(module, 0, ids.toArray(UUID[]::new))
          .andExpect(status().isUnprocessableContent())
          .andExpect(jsonPath("$.code").value("module.invalidLessonOrder"));
    }
    reorderLessons(UUID.randomUUID(), 0, one, two).andExpect(status().isNotFound());

    reorderLessons(module, 0, two, one).andExpect(status().isOk());
    reorderLessons(module, 0, one, two)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("resource.stale"));
  }

  @Test
  void deletingALessonClosesTheGapInTheOrder() throws Exception {
    UUID course = createCourse("Lesson gaps", "DRAFT");
    UUID module = createModule(course, "Gaps");
    UUID one = createLesson(module, "One");
    UUID two = createLesson(module, "Two");
    UUID three = createLesson(module, "Three");

    mockMvc
        .perform(delete(LESSONS + "/" + two).header("Authorization", admin))
        .andExpect(status().isNoContent());

    getCourse(course)
        .andExpect(jsonPath("$.modules[0].lessons.length()").value(2))
        .andExpect(jsonPath("$.modules[0].lessons[0].id").value(one.toString()))
        .andExpect(jsonPath("$.modules[0].lessons[1].id").value(three.toString()))
        .andExpect(jsonPath("$.modules[0].lessons[1].position").value(1));
  }

  @Test
  void aLessonCanBeEdited() throws Exception {
    UUID lesson = createLesson(createModule(createCourse("Editing", "DRAFT"), "Editing"), "Before");

    putLesson(lesson, "After", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value(prefix + "After"))
        .andExpect(jsonPath("$.durationSeconds").isEmpty());
    putLesson(lesson, "Stale", 0).andExpect(status().isConflict());
  }

  // --- helpers ---

  private UUID createCourse(String title, String status) throws Exception {
    return idOf(
        mockMvc
            .perform(
                post(COURSES)
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        """
                        {"title": "%s", "description": "About it", "icon": "FIRE", "status": "%s"}
                        """
                            .formatted(prefix + title, status)))
            .andExpect(status().isCreated()));
  }

  private ResultActions getCourse(UUID id) throws Exception {
    return mockMvc.perform(get(COURSES + "/" + id).header("Authorization", admin));
  }

  private ResultActions putCourse(UUID id, String title, String status, long version)
      throws Exception {
    return mockMvc.perform(
        put(COURSES + "/" + id)
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"title": "%s", "description": "About it", "icon": "EVENTS", "status": "%s",
                 "version": %d}
                """
                    .formatted(prefix + title, status, version)));
  }

  private ResultActions postModule(UUID course, String title) throws Exception {
    return mockMvc.perform(
        post(COURSES + "/" + course + "/modules")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"title\": \"%s\", \"description\": \"About it\"}".formatted(prefix + title)));
  }

  private UUID createModule(UUID course, String title) throws Exception {
    return idOf(postModule(course, title).andExpect(status().isCreated()));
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

  private ResultActions reorderModules(UUID course, long version, UUID... moduleIds)
      throws Exception {
    return mockMvc.perform(
        put(COURSES + "/" + course + "/module-order")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"moduleIds\": %s, \"version\": %d}"
                    .formatted(jsonIds(List.of(moduleIds)), version)));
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

  private ResultActions reorderLessons(UUID module, long version, UUID... lessonIds)
      throws Exception {
    return mockMvc.perform(
        put(MODULES + "/" + module + "/lesson-order")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"lessonIds\": %s, \"version\": %d}"
                    .formatted(jsonIds(List.of(lessonIds)), version)));
  }

  private static String jsonIds(List<UUID> ids) {
    return ids.stream().map(id -> "\"" + id + "\"").toList().toString();
  }

  private static UUID idOf(ResultActions result) throws Exception {
    String body = result.andReturn().getResponse().getContentAsString();
    assertThat(body).isNotBlank();
    return UUID.fromString(JsonPath.read(body, "$.id"));
  }
}
