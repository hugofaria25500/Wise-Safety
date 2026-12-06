package pt.wisesafety.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.sql.Timestamp;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import pt.wisesafety.support.IntegrationTest;

class AuthControllerIT extends IntegrationTest {

  @Autowired private JdbcTemplate jdbc;

  @Test
  void loggingInDoesNotChangeTheAccountVersion() throws Exception {
    // Two logins at once must not clash: the login time is written without bumping the version.
    String email = uniqueEmail();
    register(email);
    Long before =
        jdbc.queryForObject("select version from users where email = ?", Long.class, email);

    for (int attempt = 0; attempt < 2; attempt++) {
      mockMvc
          .perform(
              post("/api/v1/auth/login")
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"email\": \"%s\", \"password\": \"%s\"}".formatted(email, PASSWORD)))
          .andExpect(status().isOk());
    }

    assertThat(jdbc.queryForObject("select version from users where email = ?", Long.class, email))
        .isEqualTo(before);
    assertThat(
            jdbc.queryForObject(
                "select last_login_at from users where email = ?", Timestamp.class, email))
        .isNotNull();
  }

  @Test
  void registerReturnsTokenUserAndSecureRefreshCookie() throws Exception {
    String email = uniqueEmail();

    mockMvc
        .perform(
            post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"email": "%s", "password": "Password123!", "displayName": " Ana "}
                    """
                        .formatted(email.toUpperCase())))
        .andExpect(status().isCreated())
        .andExpect(header().string("Location", "/api/v1/users/me"))
        .andExpect(jsonPath("$.accessToken").isNotEmpty())
        .andExpect(jsonPath("$.tokenType").value("Bearer"))
        .andExpect(jsonPath("$.expiresIn").value(900))
        .andExpect(jsonPath("$.user.email").value(email))
        .andExpect(jsonPath("$.user.displayName").value("Ana"))
        .andExpect(jsonPath("$.user.role").value("USER"))
        .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
        .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
        .andExpect(header().string("Set-Cookie", containsString("SameSite=Strict")))
        .andExpect(header().string("Set-Cookie", containsString("Path=/api/v1/auth")));
  }

  @Test
  void registerWithExistingEmailInAnyCaseReturns409() throws Exception {
    String email = uniqueEmail();
    register(email);

    registerRequest(email.toUpperCase(), "Password123!", "Other")
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("user.emailAlreadyUsed"));
  }

  @Test
  void registerWithInvalidFieldsReturns400WithFieldCodes() throws Exception {
    registerRequest("not-an-email", "short", "")
        .andExpect(status().isBadRequest())
        .andExpect(header().string("Content-Type", "application/problem+json"))
        .andExpect(jsonPath("$.code").value("validation.failed"))
        .andExpect(jsonPath("$.errors[*].code", hasItem("auth.email.invalid")))
        .andExpect(jsonPath("$.errors[*].code", hasItem("auth.password.length")))
        .andExpect(jsonPath("$.errors[*].code", hasItem("auth.displayName.required")));
  }

  @Test
  void loginWithValidCredentialsReturnsToken() throws Exception {
    String email = uniqueEmail();
    register(email);

    loginRequest(email, PASSWORD)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.accessToken").isNotEmpty())
        .andExpect(header().string("Set-Cookie", containsString("refresh_token=")));
  }

  @Test
  void loginWithWrongPasswordOrUnknownEmailReturnsSame401() throws Exception {
    String email = uniqueEmail();
    register(email);

    loginRequest(email, "WrongPassword1!")
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("auth.invalidCredentials"));
    loginRequest(uniqueEmail(), PASSWORD)
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("auth.invalidCredentials"));
  }

  @Test
  void refreshRotatesTheTokenAndDetectsReuse() throws Exception {
    String first = refreshCookie(register(uniqueEmail()));

    MvcResult refreshed = refresh(first).andExpect(status().isOk()).andReturn();
    String second = refreshCookie(refreshed);
    assertThat(second).isNotEqualTo(first);

    // Reusing the old token = possible theft → 401 and the whole family is revoked.
    refresh(first)
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("auth.invalidRefreshToken"));
    refresh(second).andExpect(status().isUnauthorized());
  }

  @Test
  void refreshWithoutCookieReturns401() throws Exception {
    mockMvc
        .perform(post("/api/v1/auth/refresh"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("auth.invalidRefreshToken"));
  }

  @Test
  void logoutRevokesTokenAndClearsCookie() throws Exception {
    String token = refreshCookie(register(uniqueEmail()));

    mockMvc
        .perform(post("/api/v1/auth/logout").cookie(new Cookie("refresh_token", token)))
        .andExpect(status().isNoContent())
        .andExpect(header().string("Set-Cookie", containsString("Max-Age=0")));

    refresh(token).andExpect(status().isUnauthorized());
  }

  private ResultActions registerRequest(String email, String password, String displayName)
      throws Exception {
    return mockMvc.perform(
        post("/api/v1/auth/register")
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"email": "%s", "password": "%s", "displayName": "%s"}
                """
                    .formatted(email, password, displayName)));
  }

  private ResultActions loginRequest(String email, String password) throws Exception {
    return mockMvc.perform(
        post("/api/v1/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(
                """
                {"email": "%s", "password": "%s"}
                """
                    .formatted(email, password)));
  }

  private ResultActions refresh(String token) throws Exception {
    return mockMvc.perform(post("/api/v1/auth/refresh").cookie(new Cookie("refresh_token", token)));
  }
}
