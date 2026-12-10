package pt.wisesafety.training;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;

/** Attaching MP4 videos to lessons, against a real S3 API (RustFS) and the real database. */
class LessonVideoIT extends IntegrationTest {

  private static final byte[] FILE =
      "not really a video".getBytes(java.nio.charset.StandardCharsets.UTF_8);

  private final HttpClient http = HttpClient.newHttpClient();

  @Autowired private S3Client s3;
  @Autowired private StorageProperties storageProperties;

  private String admin;
  private String bucket;
  private String prefix;
  private Object lastCourseId;
  private Object lastModuleId;

  @BeforeEach
  void setUp() throws Exception {
    admin = newAdminBearer();
    prefix = "it-" + UUID.randomUUID().toString().substring(0, 8) + " ";
    bucket = storageProperties.buckets().videos();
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
    String base = "/api/v1/admin/lessons/" + UUID.randomUUID();
    return List.of(
        post(base + "/video-upload"),
        post(base + "/video-upload/complete"),
        delete(base + "/video"));
  }

  // --- the upload flow ---

  @Test
  void anAdminUploadsAnMp4AndItBecomesTheLessonsVideo() throws Exception {
    UUID lesson = createLesson();

    String key = upload(lesson, FILE);
    complete(lesson, key, 125)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.durationSeconds").value(125))
        .andExpect(jsonPath("$.videoSizeBytes").value(FILE.length));

    assertThat(s3.headObject(request -> request.bucket(bucket).key(key)).contentLength())
        .isEqualTo(FILE.length);
  }

  @Test
  void theResponseNeverRevealsTheStorageKey() throws Exception {
    UUID lesson = createLesson();
    String key = upload(lesson, FILE);

    String body = complete(lesson, key, 10).andReturn().getResponse().getContentAsString();

    assertThat(body).doesNotContain(key).doesNotContain("videoKey");
  }

  @Test
  void onlyMp4FilesAreAccepted() throws Exception {
    UUID lesson = createLesson();

    start(lesson, "video/quicktime", 100)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("lesson.video.notMp4"));
  }

  @Test
  void aVideoOverTheSizeLimitIsRefused() throws Exception {
    UUID lesson = createLesson();

    start(lesson, "video/mp4", 10L * 1024 * 1024 * 1024)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("lesson.video.tooLarge"));
  }

  @Test
  void theUploadLinkRefusesAFileOfAnotherSize() throws Exception {
    UUID lesson = createLesson();
    String url =
        JsonPath.read(
            start(lesson, "video/mp4", 5).andReturn().getResponse().getContentAsString(),
            "$.uploadUrl");

    HttpResponse<Void> response = put(url, FILE);

    assertThat(response.statusCode()).isGreaterThanOrEqualTo(400);
  }

  @Test
  void completingWithoutSendingTheFileIsRefused() throws Exception {
    UUID lesson = createLesson();
    String key =
        JsonPath.read(
            start(lesson, "video/mp4", FILE.length).andReturn().getResponse().getContentAsString(),
            "$.key");

    complete(lesson, key, 10)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("lesson.video.notUploaded"));
  }

  @Test
  void aKeyFromAnotherLessonIsRefused() throws Exception {
    UUID lesson = createLesson();
    UUID other = createLesson();
    String otherKey = upload(other, FILE);

    complete(lesson, otherKey, 10)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("lesson.video.notUploaded"));
  }

  @Test
  void aNewVideoReplacesTheOldOneAndDeletesItsFile() throws Exception {
    UUID lesson = createLesson();
    String first = upload(lesson, FILE);
    complete(lesson, first, 10).andExpect(status().isOk());

    String second = upload(lesson, "second file".getBytes(java.nio.charset.StandardCharsets.UTF_8));
    complete(lesson, second, 20)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.durationSeconds").value(20));

    assertThat(exists(first)).isFalse();
    assertThat(exists(second)).isTrue();
  }

  @Test
  void removingTheVideoClearsTheLessonAndDeletesTheFile() throws Exception {
    UUID lesson = createLesson();
    String key = upload(lesson, FILE);
    complete(lesson, key, 10);

    mockMvc
        .perform(
            delete("/api/v1/admin/lessons/" + lesson + "/video").header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.videoSizeBytes").isEmpty())
        .andExpect(jsonPath("$.durationSeconds").isEmpty());

    assertThat(exists(key)).isFalse();
  }

  @Test
  void deletingTheLessonDeletesItsFile() throws Exception {
    UUID lesson = createLesson();
    String key = upload(lesson, FILE);
    complete(lesson, key, 10);

    mockMvc
        .perform(delete("/api/v1/admin/lessons/" + lesson).header("Authorization", admin))
        .andExpect(status().isNoContent());

    assertThat(exists(key)).isFalse();
  }

  @Test
  void deletingTheModuleDeletesTheFilesOfItsLessons() throws Exception {
    UUID lesson = createLesson();
    String key = upload(lesson, FILE);
    complete(lesson, key, 10);

    mockMvc
        .perform(delete("/api/v1/admin/modules/" + lastModuleId).header("Authorization", admin))
        .andExpect(status().isNoContent());

    assertThat(exists(key)).isFalse();
  }

  @Test
  void deletingTheCourseDeletesTheFilesOfItsLessons() throws Exception {
    UUID lesson = createLesson();
    String key = upload(lesson, FILE);
    complete(lesson, key, 10);

    mockMvc
        .perform(delete("/api/v1/admin/courses/" + lastCourseId).header("Authorization", admin))
        .andExpect(status().isNoContent());

    assertThat(exists(key)).isFalse();
  }

  @Test
  void theUploadLinkRefusesAnotherContentType() throws Exception {
    UUID lesson = createLesson();
    String url =
        JsonPath.read(
            start(lesson, "video/mp4", FILE.length).andReturn().getResponse().getContentAsString(),
            "$.uploadUrl");

    HttpResponse<Void> response =
        http.send(
            HttpRequest.newBuilder(URI.create(url))
                .header("Content-Type", "text/html")
                .PUT(HttpRequest.BodyPublishers.ofByteArray(FILE))
                .build(),
            HttpResponse.BodyHandlers.discarding());

    assertThat(response.statusCode()).isGreaterThanOrEqualTo(400);
  }

  @Test
  void aStoredFileThatIsNotAnMp4IsRefusedAndDeleted() throws Exception {
    UUID lesson = createLesson();
    String key = "lessons/" + lesson + "/" + UUID.randomUUID() + ".mp4";
    s3.putObject(
        request -> request.bucket(bucket).key(key).contentType("text/html"),
        software.amazon.awssdk.core.sync.RequestBody.fromBytes(FILE));

    complete(lesson, key, 10)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("lesson.video.notUploaded"));

    assertThat(exists(key)).isFalse();
  }

  @Test
  void unknownLessonsAreNotFound() throws Exception {
    start(UUID.randomUUID(), "video/mp4", 10).andExpect(status().isNotFound());
    complete(UUID.randomUUID(), "lessons/x/y.mp4", 10).andExpect(status().isNotFound());
    mockMvc
        .perform(
            delete("/api/v1/admin/lessons/" + UUID.randomUUID() + "/video")
                .header("Authorization", admin))
        .andExpect(status().isNotFound());
  }

  @Test
  void theBodiesAreValidated() throws Exception {
    UUID lesson = createLesson();
    String base = "/api/v1/admin/lessons/" + lesson;
    for (var request :
        List.of(
            post(base + "/video-upload").content("{\"contentType\": \"\", \"sizeBytes\": 0}"),
            post(base + "/video-upload/complete")
                .content("{\"key\": \"\", \"durationSeconds\": 999999}"))) {
      mockMvc
          .perform(request.header("Authorization", admin).contentType(MediaType.APPLICATION_JSON))
          .andExpect(status().isBadRequest())
          .andExpect(jsonPath("$.code").value("validation.failed"));
    }
  }

  // --- helpers ---

  private ResultActions start(UUID lesson, String contentType, long sizeBytes) throws Exception {
    return mockMvc.perform(
        post("/api/v1/admin/lessons/" + lesson + "/video-upload")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                "{\"contentType\": \"%s\", \"sizeBytes\": %d}".formatted(contentType, sizeBytes)));
  }

  private ResultActions complete(UUID lesson, String key, int durationSeconds) throws Exception {
    return mockMvc.perform(
        post("/api/v1/admin/lessons/" + lesson + "/video-upload/complete")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"key\": \"%s\", \"durationSeconds\": %d}".formatted(key, durationSeconds)));
  }

  /** Starts an upload and sends the bytes to the presigned URL, like the browser does. */
  private String upload(UUID lesson, byte[] bytes) throws Exception {
    String body =
        start(lesson, "video/mp4", bytes.length)
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();
    HttpResponse<Void> response = put(JsonPath.read(body, "$.uploadUrl"), bytes);
    assertThat(response.statusCode()).isEqualTo(200);
    return JsonPath.read(body, "$.key");
  }

  private HttpResponse<Void> put(String url, byte[] bytes) throws Exception {
    return http.send(
        HttpRequest.newBuilder(URI.create(url))
            .header("Content-Type", "video/mp4")
            .PUT(HttpRequest.BodyPublishers.ofByteArray(bytes))
            .build(),
        HttpResponse.BodyHandlers.discarding());
  }

  private boolean exists(String key) {
    try {
      s3.headObject(request -> request.bucket(bucket).key(key));
      return true;
    } catch (NoSuchKeyException missing) {
      return false;
    }
  }

  private UUID createLesson() throws Exception {
    String course =
        mockMvc
            .perform(
                post("/api/v1/admin/courses")
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        """
                        {"title": "%sCourse", "description": "x", "icon": "FIRE", "status": "DRAFT"}
                        """
                            .formatted(prefix)))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    lastCourseId = JsonPath.read(course, "$.id");
    String module =
        mockMvc
            .perform(
                post("/api/v1/admin/courses/" + lastCourseId + "/modules")
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"title\": \"%sModule\", \"description\": \"x\"}".formatted(prefix)))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    lastModuleId = JsonPath.read(module, "$.id");
    String lesson =
        mockMvc
            .perform(
                post("/api/v1/admin/modules/" + lastModuleId + "/lessons")
                    .header("Authorization", admin)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"title\": \"%sLesson\", \"description\": \"x\"}".formatted(prefix)))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return UUID.fromString(JsonPath.read(lesson, "$.id"));
  }
}
