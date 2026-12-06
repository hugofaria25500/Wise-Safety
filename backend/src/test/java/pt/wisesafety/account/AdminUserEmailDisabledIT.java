package pt.wisesafety.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.TestPropertySource;
import pt.wisesafety.support.IntegrationTest;

/** Testing mode (email disabled): an invitation sends nothing and the account is active at once. */
@TestPropertySource(
    properties = {
      "app.invitations.email-enabled=false",
      "app.invitations.default-password=TestingPass123!"
    })
class AdminUserEmailDisabledIT extends IntegrationTest {

  @Autowired private JdbcTemplate jdbc;

  @Test
  void theInvitedAccountIsActiveAtOnceWithTheDefaultPasswordAndNoEmailIsQueued() throws Exception {
    String admin = newAdminBearer();
    String email = uniqueEmail();

    mockMvc
        .perform(
            post("/api/v1/admin/users/invitations")
                .header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"email": "%s", "displayName": "Tester", "language": "en"}
                    """
                        .formatted(email)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.status").value("ACTIVE"));

    mockMvc
        .perform(
            post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"email": "%s", "password": "TestingPass123!"}
                    """
                        .formatted(email)))
        .andExpect(status().isOk());
    Integer emails =
        jdbc.queryForObject(
            "select count(*) from email_outbox where recipient = ?", Integer.class, email);
    assertThat(emails).isZero();
  }
}
