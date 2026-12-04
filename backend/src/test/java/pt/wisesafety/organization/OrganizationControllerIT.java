package pt.wisesafety.organization;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;
import pt.wisesafety.support.IntegrationTest;

/**
 * End-to-end tests of the admin organizations API through security, validation and the real
 * database. Organizations are global, so every test uses names with its own unique prefix.
 */
class OrganizationControllerIT extends IntegrationTest {

  private static final String BASE = "/api/v1/admin/organizations";

  @Autowired private JdbcTemplate jdbc;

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
    String item = BASE + "/" + UUID.randomUUID();
    for (var request : List.of(get(BASE), post(BASE), get(item), put(item), delete(item))) {
      mockMvc
          .perform(request)
          .andExpect(status().isUnauthorized())
          .andExpect(jsonPath("$.code").value("auth.unauthorized"));
    }
  }

  @Test
  void everyEndpointReturns403ForTrainees() throws Exception {
    String trainee = newUserBearer();
    String item = BASE + "/" + createOrganization(prefix + "ACME", "COMPANY");
    String body =
        """
        {"name": "%sSneaky", "type": "OTHER", "version": 0}
        """
            .formatted(prefix);

    for (var request :
        List.of(
            get(BASE),
            post(BASE).contentType(MediaType.APPLICATION_JSON).content(body),
            get(item),
            put(item).contentType(MediaType.APPLICATION_JSON).content(body),
            delete(item))) {
      mockMvc
          .perform(request.header("Authorization", trainee))
          .andExpect(status().isForbidden())
          .andExpect(jsonPath("$.code").value("auth.forbidden"));
    }
  }

  // --- get ---

  @Test
  void getReturnsTheOrganization() throws Exception {
    String id = createOrganization(prefix + "ACME", "UNIVERSITY");

    mockMvc
        .perform(get(BASE + "/" + id).header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(id))
        .andExpect(jsonPath("$.name").value(prefix + "ACME"))
        .andExpect(jsonPath("$.type").value("UNIVERSITY"));
  }

  // --- create ---

  @Test
  void createReturns201WithLocation() throws Exception {
    create(admin, "  " + prefix + "ACME  ", "COMPANY")
        .andExpect(status().isCreated())
        .andExpect(header().string("Location", startsWith(BASE + "/")))
        .andExpect(jsonPath("$.name").value(prefix + "ACME"))
        .andExpect(jsonPath("$.type").value("COMPANY"))
        .andExpect(jsonPath("$.version").value(0));
  }

  @Test
  void createWithADuplicateNameReturns409() throws Exception {
    createOrganization(prefix + "ACME", "COMPANY");

    create(admin, (prefix + "acme").toUpperCase(java.util.Locale.ROOT), "OTHER")
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("organization.nameAlreadyExists"));
  }

  @Test
  void createWithInvalidFieldsReturns400() throws Exception {
    mockMvc
        .perform(
            post(BASE)
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\": \" \"}"))
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.errors[?(@.field == 'name')].code").value("organization.name.required"))
        .andExpect(
            jsonPath("$.errors[?(@.field == 'type')].code").value("organization.type.required"));
  }

  // --- list ---

  @Test
  void listSortsByNameAndFiltersByTextAndType() throws Exception {
    createOrganization(prefix + "Beta", "COMPANY");
    createOrganization(prefix + "Alpha", "UNIVERSITY");
    createOrganization(prefix + "Gamma", "COMPANY");

    mockMvc
        .perform(get(BASE).param("q", prefix).header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(3))
        .andExpect(
            jsonPath(
                "$.content[*].name",
                contains(prefix + "Alpha", prefix + "Beta", prefix + "Gamma")));
    mockMvc
        .perform(
            get(BASE).param("q", prefix).param("type", "COMPANY").header("Authorization", admin))
        .andExpect(jsonPath("$.content[*].name", contains(prefix + "Beta", prefix + "Gamma")));
  }

  @Test
  void searchTreatsLikeWildcardsAsText() throws Exception {
    createOrganization(prefix + "100% Safe", "OTHER");
    createOrganization(prefix + "1000 Safe", "OTHER");

    mockMvc
        .perform(get(BASE).param("q", prefix + "100%").header("Authorization", admin))
        .andExpect(jsonPath("$.totalElements").value(1));
  }

  // --- update ---

  @Test
  void updateChangesTheOrganizationAndBumpsTheVersion() throws Exception {
    String id = createOrganization(prefix + "ACME", "COMPANY");

    update(id, prefix + "ACME Lda", "COMPANY", 0)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.name").value(prefix + "ACME Lda"))
        .andExpect(jsonPath("$.version").value(1));
  }

  @Test
  void updateWithAStaleVersionReturns409() throws Exception {
    String id = createOrganization(prefix + "ACME", "COMPANY");
    update(id, prefix + "First", "COMPANY", 0).andExpect(status().isOk());

    update(id, prefix + "Second", "COMPANY", 0)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("resource.stale"));
  }

  @Test
  void updateToANameUsedByAnotherOrganizationReturns409() throws Exception {
    createOrganization(prefix + "ACME", "COMPANY");
    String id = createOrganization(prefix + "Globex", "COMPANY");

    update(id, prefix + "acme", "COMPANY", 0)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("organization.nameAlreadyExists"));
  }

  @Test
  void updateOfAMissingOrganizationReturns404() throws Exception {
    update(UUID.randomUUID().toString(), prefix + "X", "OTHER", 0)
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("organization.notFound"));
  }

  // --- delete ---

  @Test
  void deleteRemovesAnEmptyOrganization() throws Exception {
    String id = createOrganization(prefix + "ACME", "COMPANY");

    mockMvc
        .perform(delete(BASE + "/" + id).header("Authorization", admin))
        .andExpect(status().isNoContent());
    mockMvc
        .perform(get(BASE + "/" + id).header("Authorization", admin))
        .andExpect(status().isNotFound());
  }

  @Test
  void deleteRefusesWhileUsersBelongToTheOrganization() throws Exception {
    String id = createOrganization(prefix + "ACME", "COMPANY");
    String email = uniqueEmail();
    register(email);
    // Assigning users to organizations arrives with invitations; set it directly for now.
    jdbc.update("update users set organization_id = ? where email = ?", UUID.fromString(id), email);

    mockMvc
        .perform(delete(BASE + "/" + id).header("Authorization", admin))
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("organization.hasUsers"));
  }

  @Test
  void deleteOfAMissingOrganizationReturns404() throws Exception {
    mockMvc
        .perform(delete(BASE + "/" + UUID.randomUUID()).header("Authorization", admin))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("organization.notFound"));
  }

  // --- helpers ---

  private ResultActions create(String bearer, String name, String type) throws Exception {
    return mockMvc.perform(
        post(BASE)
            .header("Authorization", bearer)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"name": "%s", "type": "%s"}
                """
                    .formatted(name, type)));
  }

  private String createOrganization(String name, String type) throws Exception {
    String body =
        create(admin, name, type)
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();
    return JsonPath.read(body, "$.id");
  }

  private ResultActions update(String id, String name, String type, long version) throws Exception {
    return mockMvc.perform(
        put(BASE + "/" + id)
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"name": "%s", "type": "%s", "version": %d}
                """
                    .formatted(name, type, version)));
  }
}
