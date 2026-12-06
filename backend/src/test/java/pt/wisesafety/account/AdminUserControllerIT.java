package pt.wisesafety.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;
import pt.wisesafety.support.IntegrationTest;
import pt.wisesafety.user.Role;
import pt.wisesafety.user.UserService;

/**
 * Invitation-only access, end to end: admin invites, the email carries a 72-hour link, the person
 * accepts and logs in. Emails are read from the outbox table.
 */
class AdminUserControllerIT extends IntegrationTest {

  private static final String BASE = "/api/v1/admin/users";
  private static final String NEW_PASSWORD = "BrandNewPass1!";
  private static final Pattern LINK = Pattern.compile("/convite/([A-Za-z0-9_-]+)");

  @Autowired private JdbcTemplate jdbc;
  @Autowired private UserService userService;

  private String admin;

  @BeforeEach
  void setUp() throws Exception {
    admin = newAdminBearer();
  }

  // --- security ---

  @Test
  void everyEndpointReturns401WithoutAToken() throws Exception {
    String id = BASE + "/" + UUID.randomUUID();
    for (var request :
        List.of(
            get(BASE),
            post(BASE + "/invitations"),
            post(id + "/resend-invitation"),
            post(id + "/deactivate"),
            post(id + "/reactivate"))) {
      mockMvc
          .perform(request)
          .andExpect(status().isUnauthorized())
          .andExpect(jsonPath("$.code").value("auth.unauthorized"));
    }
  }

  @Test
  void everyEndpointReturns403ForTrainees() throws Exception {
    String trainee = newUserBearer();
    String id = BASE + "/" + UUID.randomUUID();
    for (var request :
        List.of(
            get(BASE),
            post(BASE + "/invitations"),
            post(id + "/resend-invitation"),
            post(id + "/deactivate"),
            post(id + "/reactivate"))) {
      mockMvc
          .perform(request.header("Authorization", trainee))
          .andExpect(status().isForbidden())
          .andExpect(jsonPath("$.code").value("auth.forbidden"));
    }
  }

  // --- invite and accept ---

  @Test
  void invitingCreatesAnInvitedAccountThatCannotLogInYet() throws Exception {
    String email = uniqueEmail();

    invite(email)
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.status").value("INVITED"))
        .andExpect(jsonPath("$.inviteExpiresAt").isNotEmpty());

    login(email, NEW_PASSWORD).andExpect(status().isUnauthorized());
  }

  @Test
  void theInvitationLinkIsValidFor72Hours() throws Exception {
    String email = uniqueEmail();
    invite(email).andExpect(status().isCreated());

    Double seconds =
        jdbc.queryForObject(
            """
            select extract(epoch from (t.expires_at - u.created_at))
            from account_tokens t join users u on u.id = t.user_id where u.email = ?
            """,
            Double.class,
            email);

    // The link is created right after the account, so allow a few seconds of difference.
    assertThat(seconds).isBetween(72 * 3600.0, 72 * 3600.0 + 10);
  }

  @Test
  void acceptingTheInvitationActivatesTheAccountAndLogsTheUserIn() throws Exception {
    String email = uniqueEmail();
    invite(email).andExpect(status().isCreated());

    accept(latestLinkTokenFor(email), NEW_PASSWORD)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.accessToken").isNotEmpty())
        .andExpect(
            header().string("Set-Cookie", org.hamcrest.Matchers.containsString("refresh_token=")));
    login(email, NEW_PASSWORD).andExpect(status().isOk());
    assertThat(statusOf(email)).isEqualTo("ACTIVE");
  }

  @Test
  void aLinkWorksOnlyOnce() throws Exception {
    String email = uniqueEmail();
    invite(email).andExpect(status().isCreated());
    String token = latestLinkTokenFor(email);
    accept(token, NEW_PASSWORD).andExpect(status().isOk());

    accept(token, "AnotherPass1!")
        .andExpect(status().isGone())
        .andExpect(jsonPath("$.code").value("auth.tokenInvalidOrExpired"));
  }

  @Test
  void anExpiredLinkIsRefusedAndTheAccountStaysInvited() throws Exception {
    String email = uniqueEmail();
    invite(email).andExpect(status().isCreated());
    jdbc.update(
        """
        update account_tokens set expires_at = now() - interval '1 second'
        where user_id = (select id from users where email = ?)
        """,
        email);

    accept(latestLinkTokenFor(email), NEW_PASSWORD)
        .andExpect(status().isGone())
        .andExpect(jsonPath("$.code").value("auth.tokenInvalidOrExpired"));
    assertThat(statusOf(email)).isEqualTo("INVITED");
  }

  @Test
  void anUnknownLinkGetsTheSameAnswer() throws Exception {
    accept("not-a-real-token", NEW_PASSWORD)
        .andExpect(status().isGone())
        .andExpect(jsonPath("$.code").value("auth.tokenInvalidOrExpired"));
  }

  @Test
  void invitingAnExistingEmailIsAConflict() throws Exception {
    String email = uniqueEmail();
    invite(email).andExpect(status().isCreated());

    invite(email)
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("user.emailAlreadyUsed"));
  }

  @Test
  void invitingValidatesTheInput() throws Exception {
    mockMvc
        .perform(
            post(BASE + "/invitations")
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"nope\", \"displayName\": \"\", \"language\": \"fr\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("validation.failed"));
  }

  // --- resend ---

  @Test
  void resendingStopsTheOldLinkAndSendsANewOne() throws Exception {
    String email = uniqueEmail();
    UUID id = idOf(invite(email).andExpect(status().isCreated()));
    String oldToken = latestLinkTokenFor(email);

    resend(id).andExpect(status().isOk());

    accept(oldToken, NEW_PASSWORD).andExpect(status().isGone());
    accept(latestLinkTokenFor(email), NEW_PASSWORD).andExpect(status().isOk());
  }

  @Test
  void resendingToAnActiveAccountIsRefused() throws Exception {
    String email = uniqueEmail();
    UUID id = idOf(invite(email).andExpect(status().isCreated()));
    accept(latestLinkTokenFor(email), NEW_PASSWORD).andExpect(status().isOk());

    resend(id)
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("user.notInvited"));
  }

  // --- deactivate / reactivate ---

  @Test
  void aDeactivatedAccountCannotLogInOrRefreshAndCanBeReactivated() throws Exception {
    String email = uniqueEmail();
    UUID id = idOf(invite(email).andExpect(status().isCreated()));
    var accepted =
        accept(latestLinkTokenFor(email), NEW_PASSWORD).andExpect(status().isOk()).andReturn();
    String refreshToken = refreshCookie(accepted);

    mockMvc
        .perform(post(BASE + "/" + id + "/deactivate").header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("DISABLED"));

    login(email, NEW_PASSWORD)
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("auth.invalidCredentials"));
    mockMvc
        .perform(
            post("/api/v1/auth/refresh")
                .cookie(new jakarta.servlet.http.Cookie("refresh_token", refreshToken)))
        .andExpect(status().isUnauthorized());

    mockMvc
        .perform(post(BASE + "/" + id + "/reactivate").header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("ACTIVE"));
    login(email, NEW_PASSWORD).andExpect(status().isOk());
  }

  @Test
  void anAdminCannotDeactivateThemself() throws Exception {
    String email = uniqueEmail();
    UUID adminId = userService.register(email, PASSWORD, "Self Admin", Role.ADMIN).getId();

    mockMvc
        .perform(
            post(BASE + "/" + adminId + "/deactivate").header("Authorization", bearerFor(email)))
        .andExpect(status().isUnprocessableContent())
        .andExpect(jsonPath("$.code").value("user.cannotDeactivateSelf"));
  }

  @Test
  void aRefreshTokenIssuedBeforeDeactivationStaysDeadAfterReactivation() throws Exception {
    String email = uniqueEmail();
    UUID id = idOf(invite(email).andExpect(status().isCreated()));
    String refreshToken =
        refreshCookie(
            accept(latestLinkTokenFor(email), NEW_PASSWORD).andExpect(status().isOk()).andReturn());

    mockMvc.perform(post(BASE + "/" + id + "/deactivate").header("Authorization", admin));
    mockMvc.perform(post(BASE + "/" + id + "/reactivate").header("Authorization", admin));

    mockMvc
        .perform(
            post("/api/v1/auth/refresh")
                .cookie(new jakarta.servlet.http.Cookie("refresh_token", refreshToken)))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void reactivatingAnAccountThatNeverAcceptedPutsItBackToInvited() throws Exception {
    UUID id = idOf(invite(uniqueEmail()).andExpect(status().isCreated()));

    mockMvc.perform(post(BASE + "/" + id + "/deactivate").header("Authorization", admin));

    mockMvc
        .perform(post(BASE + "/" + id + "/reactivate").header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("INVITED"));
  }

  @Test
  void aLinkStopsWorkingWhenTheAccountIsDeactivated() throws Exception {
    String email = uniqueEmail();
    UUID id = idOf(invite(email).andExpect(status().isCreated()));
    mockMvc
        .perform(post(BASE + "/" + id + "/deactivate").header("Authorization", admin))
        .andExpect(status().isOk());

    accept(latestLinkTokenFor(email), NEW_PASSWORD)
        .andExpect(status().isGone())
        .andExpect(jsonPath("$.code").value("auth.tokenInvalidOrExpired"));
  }

  @Test
  void unknownAccountsAreNotFound() throws Exception {
    String id = BASE + "/" + UUID.randomUUID();
    for (String action : List.of("/resend-invitation", "/deactivate", "/reactivate")) {
      mockMvc
          .perform(post(id + action).header("Authorization", admin))
          .andExpect(status().isNotFound());
    }
  }

  @Test
  void invitingToAnUnknownOrganizationIsNotFound() throws Exception {
    mockMvc
        .perform(
            post(BASE + "/invitations")
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"email": "%s", "displayName": "Ana", "language": "pt-PT", "organizationId": "%s"}
                    """
                        .formatted(uniqueEmail(), UUID.randomUUID())))
        .andExpect(status().isNotFound());
  }

  @Test
  void acceptingValidatesTheInput() throws Exception {
    accept("", "short").andExpect(status().isBadRequest());
  }

  // --- list ---

  @Test
  void theListFiltersByStatusAndSearchText() throws Exception {
    String email = uniqueEmail();
    invite(email).andExpect(status().isCreated());

    mockMvc
        .perform(get(BASE).param("q", email).header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(1))
        .andExpect(jsonPath("$.content[0].email").value(email))
        .andExpect(jsonPath("$.content[0].status").value("INVITED"));
    mockMvc
        .perform(
            get(BASE).param("q", email).param("status", "ACTIVE").header("Authorization", admin))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(0));
  }

  // --- helpers ---

  private ResultActions invite(String email) throws Exception {
    return mockMvc.perform(
        post(BASE + "/invitations")
            .header("Authorization", admin)
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"email": "%s", "displayName": "Invited Person", "language": "pt-PT"}
                """
                    .formatted(email)));
  }

  private ResultActions resend(UUID id) throws Exception {
    return mockMvc.perform(
        post(BASE + "/" + id + "/resend-invitation").header("Authorization", admin));
  }

  private ResultActions accept(String token, String password) throws Exception {
    return mockMvc.perform(
        post("/api/v1/auth/invitations/accept")
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"token": "%s", "password": "%s"}
                """
                    .formatted(token, password)));
  }

  private ResultActions login(String email, String password) throws Exception {
    return mockMvc.perform(
        post("/api/v1/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"email": "%s", "password": "%s"}
                """
                    .formatted(email, password)));
  }

  private static UUID idOf(ResultActions result) throws Exception {
    String body = result.andReturn().getResponse().getContentAsString();
    return UUID.fromString(JsonPath.read(body, "$.id"));
  }

  private String statusOf(String email) {
    return jdbc.queryForObject("select status from users where email = ?", String.class, email);
  }

  /** The token in the most recent invitation email sent to this address. */
  private String latestLinkTokenFor(String email) {
    String params =
        jdbc.queryForObject(
            "select params::text from email_outbox where recipient = ? order by created_at desc limit 1",
            String.class,
            email);
    Matcher matcher = LINK.matcher(params);
    assertThat(matcher.find()).as("invitation link in the email").isTrue();
    return matcher.group(1);
  }

  private String bearerFor(String email) throws Exception {
    return bearer(login(email, PASSWORD).andExpect(status().isOk()).andReturn());
  }
}
