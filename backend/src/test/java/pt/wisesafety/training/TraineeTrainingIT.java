package pt.wisesafety.training;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pt.wisesafety.shared.storage.StorageProperties;
import pt.wisesafety.support.IntegrationTest;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.NoSuchBucketException;

class TraineeTrainingIT extends IntegrationTest {

  private static final byte[] FILE = "not really a video, but bytes".getBytes();

  private final HttpClient http = HttpClient.newHttpClient();

  @Autowired private S3Client s3;
  @Autowired private StorageProperties storageProperties;

  private String admin;
  private String trainee;
  private String prefix;

  @BeforeEach
  void setUp() throws Exception {
    admin = newAdminBearer();
    trainee = newUserBearer();
    prefix = "tt-" + UUID.randomUUID().toString().substring(0, 8) + " ";
    String bucket = storageProperties.buckets().videos();
    try {
      s3.headBucket(request -> request.bucket(bucket));
    } catch (NoSuchBucketException missing) {
      s3.createBucket(request -> request.bucket(bucket));
    }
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
  void everyEndpointReturns403ForAdmins() throws Exception {
    for (var request : everyEndpoint()) {
      mockMvc
          .perform(request.header("Authorization", admin))
          .andExpect(status().isForbidden())
          .andExpect(jsonPath("$.code").value("auth.forbidden"));
    }
  }

  private List<MockHttpServletRequestBuilder> everyEndpoint() {
    String lesson = "/api/v1/training/lessons/" + UUID.randomUUID();
    return List.of(
        get("/api/v1/training/catalog"), get(lesson + "/playback"), put(lesson + "/completion"));
  }

  // --- catalogue ---

  @Test
  void aTraineeSeesPublishedCoursesWithTheLessonsThatHaveAVideo() throws Exception {
    UUID course = createCourse("Published", "PUBLISHED");
    UUID module = createModule(course, "Module");
    UUID withVideo = createLesson(module, "With video");
    createLesson(module, "No video");
    attachVideo(withVideo);

    String body = catalog(trainee);

    assertThat(ids(body, "courses", course)).hasSize(1);
    assertThat((List<String>) JsonPath.read(body, titleOfLessons(module)))
        .containsExactly(prefix + "With video");
    assertThat(
            (List<String>) JsonPath.read(body, "$.modules[?(@.id=='" + module + "')].lessonIds[*]"))
        .containsExactly(withVideo.toString());
    assertThat((List<String>) JsonPath.read(body, "$.modules[?(@.id=='" + module + "')].courseId"))
        .containsExactly(course.toString());
    assertThat(ids(body, "lessons", withVideo)).hasSize(1);
  }

  @Test
  void draftCoursesAndTheirLessonsAreHidden() throws Exception {
    UUID course = createCourse("Draft", "DRAFT");
    UUID module = createModule(course, "Hidden module");
    UUID lesson = createLesson(module, "Hidden lesson");
    attachVideo(lesson);

    String body = catalog(trainee);

    assertThat(ids(body, "courses", course)).isEmpty();
    assertThat(ids(body, "modules", module)).isEmpty();
    assertThat(ids(body, "lessons", lesson)).isEmpty();
  }

  @Test
  void aModuleWithoutAnyVideoIsHiddenFromItsCourse() throws Exception {
    UUID course = createCourse("Mixed", "PUBLISHED");
    UUID empty = createModule(course, "Empty");
    createLesson(empty, "Not recorded yet");
    UUID ready = createModule(course, "Ready");
    attachVideo(createLesson(ready, "Recorded"));

    String body = catalog(trainee);

    assertThat(ids(body, "modules", empty)).isEmpty();
    assertThat(moduleIdsOf(body, course)).containsExactly(ready.toString());
  }

  @Test
  void aCourseShowsItsModulesInTheirOrder() throws Exception {
    UUID course = createCourse("Ordered", "PUBLISHED");
    UUID first = createModule(course, "First");
    attachVideo(createLesson(first, "One"));
    UUID second = createModule(course, "Second");
    attachVideo(createLesson(second, "Two"));
    mockMvc
        .perform(
            put("/api/v1/admin/courses/" + course + "/module-order")
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"moduleIds\": [\"%s\", \"%s\"], \"version\": 0}".formatted(second, first)))
        .andExpect(status().isOk());

    assertThat(moduleIdsOf(catalog(trainee), course))
        .containsExactly(second.toString(), first.toString());
  }

  @Test
  void aPublishedCourseWithNothingToWatchIsHidden() throws Exception {
    UUID course = createCourse("Empty", "PUBLISHED");
    createLesson(createModule(course, "No videos"), "Not recorded yet");

    assertThat(ids(catalog(trainee), "courses", course)).isEmpty();
  }

  // --- progress ---

  @Test
  void finishingALessonIsRememberedPerUserAndCanBeRepeated() throws Exception {
    UUID lesson =
        createLesson(createModule(createCourse("Published", "PUBLISHED"), "Module"), "Lesson");
    attachVideo(lesson);
    String other = newUserBearer();

    complete(lesson, trainee).andExpect(status().isNoContent());
    complete(lesson, trainee).andExpect(status().isNoContent());

    assertThat((List<String>) JsonPath.read(catalog(trainee), "$.completedLessonIds"))
        .containsExactly(lesson.toString());
    assertThat((List<String>) JsonPath.read(catalog(other), "$.completedLessonIds")).isEmpty();
  }

  @Test
  void aLessonOfADraftCourseCannotBeFinished() throws Exception {
    UUID lesson = createLesson(createModule(createCourse("Draft", "DRAFT"), "Module"), "Lesson");
    attachVideo(lesson);

    complete(lesson, trainee)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("lesson.notFound"));
  }

  @Test
  void unknownLessonsAreNotFound() throws Exception {
    complete(UUID.randomUUID(), trainee).andExpect(status().isNotFound());
    playback(UUID.randomUUID(), trainee).andExpect(status().isNotFound());
  }

  // --- playback ---

  @Test
  void aTraineeGetsALinkThatStreamsTheVideo() throws Exception {
    UUID lesson =
        createLesson(createModule(createCourse("Published", "PUBLISHED"), "Module"), "Lesson");
    attachVideo(lesson);

    String body =
        playback(lesson, trainee)
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.expiresAt").exists())
            .andReturn()
            .getResponse()
            .getContentAsString();

    HttpResponse<byte[]> response =
        http.send(
            HttpRequest.newBuilder(URI.create(JsonPath.read(body, "$.url"))).GET().build(),
            HttpResponse.BodyHandlers.ofByteArray());
    assertThat(response.statusCode()).isEqualTo(200);
    assertThat(response.body()).isEqualTo(FILE);
  }

  @Test
  void aLessonWithoutAVideoOrInADraftCourseHasNoPlayback() throws Exception {
    UUID noVideo =
        createLesson(createModule(createCourse("Published", "PUBLISHED"), "Module"), "No video");
    UUID draftLesson =
        createLesson(createModule(createCourse("Draft", "DRAFT"), "Draft module"), "Draft lesson");
    attachVideo(draftLesson);

    playback(noVideo, trainee).andExpect(status().isNotFound());
    playback(draftLesson, trainee).andExpect(status().isNotFound());
  }

  // --- helpers ---

  private String catalog(String bearer) throws Exception {
    return mockMvc
        .perform(get("/api/v1/training/catalog").header("Authorization", bearer))
        .andExpect(status().isOk())
        .andReturn()
        .getResponse()
        .getContentAsString();
  }

  private ResultActions playback(UUID lesson, String bearer) throws Exception {
    return mockMvc.perform(
        get("/api/v1/training/lessons/" + lesson + "/playback").header("Authorization", bearer));
  }

  private ResultActions complete(UUID lesson, String bearer) throws Exception {
    return mockMvc.perform(
        put("/api/v1/training/lessons/" + lesson + "/completion").header("Authorization", bearer));
  }

  private String titleOfLessons(UUID module) {
    return "$.lessons[?(@.moduleId=='" + module + "')].title";
  }

  private List<?> ids(String body, String list, UUID id) {
    return JsonPath.read(body, "$." + list + "[?(@.id=='" + id + "')]");
  }

  private static List<String> moduleIdsOf(String body, UUID course) {
    return JsonPath.read(body, "$.courses[?(@.id=='" + course + "')].moduleIds[*]");
  }

  private UUID createCourse(String title, String status) throws Exception {
    return idOf(
        postAdmin(
            "/api/v1/admin/courses",
            """
            {"title": "%s", "description": "x", "icon": "FIRE", "status": "%s"}
            """
                .formatted(prefix + title, status)));
  }

  private UUID createModule(UUID course, String title) throws Exception {
    return idOf(
        postAdmin(
            "/api/v1/admin/courses/" + course + "/modules",
            "{\"title\": \"%s\", \"description\": \"x\"}".formatted(prefix + title)));
  }

  private UUID createLesson(UUID module, String title) throws Exception {
    return idOf(
        postAdmin(
            "/api/v1/admin/modules/" + module + "/lessons",
            "{\"title\": \"%s\", \"description\": \"x\"}".formatted(prefix + title)));
  }

  private String postAdmin(String url, String json) throws Exception {
    return mockMvc
        .perform(
            post(url)
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
        .andExpect(status().isCreated())
        .andReturn()
        .getResponse()
        .getContentAsString();
  }

  private static UUID idOf(String json) {
    return UUID.fromString(JsonPath.read(json, "$.id"));
  }

  /** Uploads a file through the admin API, like the admin screen does. */
  private void attachVideo(UUID lesson) throws Exception {
    String start =
        mockMvc
            .perform(
                post("/api/v1/admin/lessons/" + lesson + "/video-upload")
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        "{\"contentType\": \"video/mp4\", \"sizeBytes\": %d}"
                            .formatted(FILE.length)))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    HttpResponse<Void> put =
        http.send(
            HttpRequest.newBuilder(URI.create(JsonPath.read(start, "$.uploadUrl")))
                .header("Content-Type", "video/mp4")
                .PUT(HttpRequest.BodyPublishers.ofByteArray(FILE))
                .build(),
            HttpResponse.BodyHandlers.discarding());
    assertThat(put.statusCode()).isEqualTo(200);
    mockMvc
        .perform(
            post("/api/v1/admin/lessons/" + lesson + "/video-upload/complete")
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"key\": \"%s\", \"durationSeconds\": 60}"
                        .formatted((String) JsonPath.read(start, "$.key"))))
        .andExpect(status().isOk());
  }
}
