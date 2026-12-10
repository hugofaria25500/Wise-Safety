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
  void aTraineeSeesPublishedCategoriesWithTheLessonsThatHaveAVideo() throws Exception {
    UUID module = createModule("Module");
    UUID withVideo = createLesson(module, "With video");
    createLesson(module, "No video");
    attachVideo(withVideo);
    UUID category = createCategory("Published", "PUBLISHED", List.of(module));

    String body = catalog(trainee);

    assertThat(ids(body, "categories", category)).hasSize(1);
    assertThat((List<String>) JsonPath.read(body, titleOfLessons(module)))
        .containsExactly(prefix + "With video");
    assertThat(
            (List<String>) JsonPath.read(body, "$.modules[?(@.id=='" + module + "')].lessonIds[*]"))
        .containsExactly(withVideo.toString());
    assertThat(ids(body, "lessons", withVideo)).hasSize(1);
  }

  @Test
  void draftCategoriesAndTheirLessonsAreHidden() throws Exception {
    UUID module = createModule("Hidden module");
    UUID lesson = createLesson(module, "Hidden lesson");
    attachVideo(lesson);
    UUID category = createCategory("Draft", "DRAFT", List.of(module));

    String body = catalog(trainee);

    assertThat(ids(body, "categories", category)).isEmpty();
    assertThat(ids(body, "modules", module)).isEmpty();
    assertThat(ids(body, "lessons", lesson)).isEmpty();
  }

  @Test
  void aModuleWithoutAnyVideoIsHiddenFromItsCategory() throws Exception {
    UUID empty = createModule("Empty");
    createLesson(empty, "Not recorded yet");
    UUID ready = createModule("Ready");
    attachVideo(createLesson(ready, "Recorded"));
    UUID category = createCategory("Mixed", "PUBLISHED", List.of(empty, ready));

    String body = catalog(trainee);

    assertThat(ids(body, "modules", empty)).isEmpty();
    assertThat(
            (List<String>)
                JsonPath.read(body, "$.categories[?(@.id=='" + category + "')].moduleIds[*]"))
        .containsExactly(ready.toString());
  }

  @Test
  void aPublishedCategoryWithNothingToWatchIsHidden() throws Exception {
    UUID module = createModule("No videos");
    createLesson(module, "Not recorded yet");
    UUID category = createCategory("Empty", "PUBLISHED", List.of(module));

    assertThat(ids(catalog(trainee), "categories", category)).isEmpty();
  }

  // --- progress ---

  @Test
  void finishingALessonIsRememberedPerUserAndCanBeRepeated() throws Exception {
    UUID module = createModule("Module");
    UUID lesson = createLesson(module, "Lesson");
    attachVideo(lesson);
    createCategory("Published", "PUBLISHED", List.of(module));
    String other = newUserBearer();

    complete(lesson, trainee).andExpect(status().isNoContent());
    complete(lesson, trainee).andExpect(status().isNoContent());

    assertThat((List<String>) JsonPath.read(catalog(trainee), "$.completedLessonIds"))
        .containsExactly(lesson.toString());
    assertThat((List<String>) JsonPath.read(catalog(other), "$.completedLessonIds")).isEmpty();
  }

  @Test
  void aLessonOfADraftCategoryCannotBeFinished() throws Exception {
    UUID module = createModule("Module");
    UUID lesson = createLesson(module, "Lesson");
    attachVideo(lesson);
    createCategory("Draft", "DRAFT", List.of(module));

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
    UUID module = createModule("Module");
    UUID lesson = createLesson(module, "Lesson");
    attachVideo(lesson);
    createCategory("Published", "PUBLISHED", List.of(module));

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
  void aLessonWithoutAVideoOrInADraftCategoryHasNoPlayback() throws Exception {
    UUID module = createModule("Module");
    UUID noVideo = createLesson(module, "No video");
    UUID draftModule = createModule("Draft module");
    UUID draftLesson = createLesson(draftModule, "Draft lesson");
    attachVideo(draftLesson);
    createCategory("Published", "PUBLISHED", List.of(module));
    createCategory("Draft", "DRAFT", List.of(draftModule));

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

  private UUID createModule(String title) throws Exception {
    return idOf(
        postAdmin(
            "/api/v1/admin/modules",
            "{\"title\": \"%s\", \"description\": \"x\"}".formatted(prefix + title)));
  }

  private UUID createLesson(UUID module, String title) throws Exception {
    return idOf(
        postAdmin(
            "/api/v1/admin/modules/" + module + "/lessons",
            "{\"title\": \"%s\", \"description\": \"x\"}".formatted(prefix + title)));
  }

  private UUID createCategory(String title, String status, List<UUID> moduleIds) throws Exception {
    String ids = moduleIds.stream().map(id -> "\"" + id + "\"").toList().toString();
    return idOf(
        postAdmin(
            "/api/v1/admin/categories",
            """
            {"title": "%s", "description": "x", "icon": "FIRE", "status": "%s", "moduleIds": %s}
            """
                .formatted(prefix + title, status, ids)));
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
