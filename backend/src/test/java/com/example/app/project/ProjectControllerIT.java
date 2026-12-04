package com.example.app.project;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.app.support.IntegrationTest;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.ResultActions;

/** End-to-end tests of the projects API through security, validation and the real database. */
class ProjectControllerIT extends IntegrationTest {

  private String owner;

  @BeforeEach
  void setUp() throws Exception {
    owner = newUserBearer();
  }

  // --- security ---

  @Test
  void requestsWithoutTokenReturn401ProblemDetails() throws Exception {
    mockMvc
        .perform(get("/api/v1/projects"))
        .andExpect(status().isUnauthorized())
        .andExpect(header().string("Content-Type", "application/problem+json"))
        .andExpect(jsonPath("$.code").value("auth.unauthorized"))
        .andExpect(jsonPath("$.correlationId").isNotEmpty());
  }

  @Test
  void requestsWithInvalidTokenReturn401() throws Exception {
    mockMvc
        .perform(get("/api/v1/projects").header("Authorization", "Bearer not-a-jwt"))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void otherUsersProjectsAreInvisible() throws Exception {
    String id = createProject(owner, "Private");
    String stranger = newUserBearer();

    mockMvc
        .perform(get("/api/v1/projects/" + id).header("Authorization", stranger))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("project.notFound"));
    mockMvc
        .perform(delete("/api/v1/projects/" + id).header("Authorization", stranger))
        .andExpect(status().isNotFound());
    mockMvc
        .perform(get("/api/v1/projects").header("Authorization", stranger))
        .andExpect(jsonPath("$.totalElements").value(0));
  }

  // --- create ---

  @Test
  void createReturns201WithLocation() throws Exception {
    create(owner, "  Website  ", "  New site ")
        .andExpect(status().isCreated())
        .andExpect(header().string("Location", startsWith("/api/v1/projects/")))
        .andExpect(jsonPath("$.name").value("Website"))
        .andExpect(jsonPath("$.description").value("New site"))
        .andExpect(jsonPath("$.status").value("ACTIVE"))
        .andExpect(jsonPath("$.version").value(0))
        .andExpect(jsonPath("$.createdAt").isNotEmpty());
  }

  @Test
  void createWithDuplicateNameReturns409() throws Exception {
    createProject(owner, "Website");

    create(owner, "WEBSITE", null)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("project.nameAlreadyExists"));
  }

  @Test
  void sameNameIsAllowedForDifferentUsers() throws Exception {
    createProject(owner, "Website");

    create(newUserBearer(), "Website", null).andExpect(status().isCreated());
  }

  @Test
  void createWithInvalidFieldsReturns400() throws Exception {
    create(owner, " ", "x".repeat(2001))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[?(@.field == 'name')].code").value("project.name.required"))
        .andExpect(
            jsonPath("$.errors[?(@.field == 'description')].code")
                .value("project.description.tooLong"));
  }

  // --- list ---

  @Test
  void listReturnsOwnProjectsNewestFirstWithFilters() throws Exception {
    createProject(owner, "Alpha");
    createProject(owner, "Beta");
    String gamma = createProject(owner, "Gamma");
    mockMvc.perform(post("/api/v1/projects/" + gamma + "/archive").header("Authorization", owner));

    mockMvc
        .perform(get("/api/v1/projects").header("Authorization", owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(3))
        .andExpect(jsonPath("$.content[*].name", contains("Gamma", "Beta", "Alpha")));

    mockMvc
        .perform(get("/api/v1/projects?status=ACTIVE&q=ALP").header("Authorization", owner))
        .andExpect(jsonPath("$.content[*].name", contains("Alpha")));

    mockMvc
        .perform(get("/api/v1/projects?size=2&page=1&sort=name,asc").header("Authorization", owner))
        .andExpect(jsonPath("$.page").value(1))
        .andExpect(jsonPath("$.size").value(2))
        .andExpect(jsonPath("$.totalPages").value(2))
        .andExpect(jsonPath("$.content[*].name", contains("Gamma")));
  }

  @Test
  void listWithUnknownSortPropertyReturns400() throws Exception {
    mockMvc
        .perform(get("/api/v1/projects?sort=passwordHash").header("Authorization", owner))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("request.invalidSort"));
  }

  // --- update / archive / delete ---

  @Test
  void updateChangesFieldsAndIncrementsVersion() throws Exception {
    String id = createProject(owner, "Old name");

    update(owner, id, "New name", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.name").value("New name"))
        .andExpect(jsonPath("$.version").value(1));
  }

  @Test
  void updateWithStaleVersionReturns409() throws Exception {
    String id = createProject(owner, "Project");
    update(owner, id, "First edit", 0).andExpect(status().isOk());

    update(owner, id, "Second edit from old screen", 0)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("resource.stale"));
  }

  @Test
  void archivedProjectCannotBeUpdated() throws Exception {
    String id = createProject(owner, "Project");

    mockMvc
        .perform(post("/api/v1/projects/" + id + "/archive").header("Authorization", owner))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("ARCHIVED"));

    update(owner, id, "Renamed", 1)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("project.archived"));
  }

  @Test
  void deleteRemovesTheProject() throws Exception {
    String id = createProject(owner, "Temporary");

    mockMvc
        .perform(delete("/api/v1/projects/" + id).header("Authorization", owner))
        .andExpect(status().isNoContent());
    mockMvc
        .perform(get("/api/v1/projects/" + id).header("Authorization", owner))
        .andExpect(status().isNotFound());
  }

  // --- helpers ---

  private ResultActions create(String bearer, String name, String description) throws Exception {
    String descriptionJson = description == null ? "null" : "\"" + description + "\"";
    return mockMvc.perform(
        post("/api/v1/projects")
            .header("Authorization", bearer)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"name": "%s", "description": %s}
                """
                    .formatted(name, descriptionJson)));
  }

  private String createProject(String bearer, String name) throws Exception {
    String body = create(bearer, name, null).andReturn().getResponse().getContentAsString();
    return JsonPath.read(body, "$.id");
  }

  private ResultActions update(String bearer, String id, String name, long version)
      throws Exception {
    return mockMvc.perform(
        put("/api/v1/projects/" + id)
            .header("Authorization", bearer)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"name": "%s", "description": null, "version": %d}
                """
                    .formatted(name, version)));
  }
}
