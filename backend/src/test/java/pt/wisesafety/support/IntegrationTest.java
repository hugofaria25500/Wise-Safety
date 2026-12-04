package pt.wisesafety.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import pt.wisesafety.user.Role;
import pt.wisesafety.user.UserService;

/**
 * Base class for integration tests ({@code *IT}): full Spring context, real PostgreSQL, MockMvc.
 * Tests create their own users with unique emails, so they never depend on each other.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
public abstract class IntegrationTest {

  protected static final String PASSWORD = "Password123!";

  @Autowired protected MockMvc mockMvc;
  @Autowired private UserService userService;

  /** A unique email so each test works with its own user. */
  protected static String uniqueEmail() {
    return "user-" + UUID.randomUUID() + "@example.com";
  }

  /** Registers a new user and returns the full response. */
  protected MvcResult register(String email) throws Exception {
    return mockMvc
        .perform(
            post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"email": "%s", "password": "%s", "displayName": "Test User"}
                    """
                        .formatted(email, PASSWORD)))
        .andExpect(status().isCreated())
        .andReturn();
  }

  /** Registers a new user and returns an {@code Authorization} header value. */
  protected String newUserBearer() throws Exception {
    return bearer(register(uniqueEmail()));
  }

  /** Creates a new ADMIN account (WiseSafety staff) and returns an {@code Authorization} value. */
  protected String newAdminBearer() throws Exception {
    String email = uniqueEmail();
    userService.register(email, PASSWORD, "Test Admin", Role.ADMIN);
    MvcResult login =
        mockMvc
            .perform(
                post("/api/v1/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        """
                        {"email": "%s", "password": "%s"}
                        """
                            .formatted(email, PASSWORD)))
            .andExpect(status().isOk())
            .andReturn();
    return bearer(login);
  }

  protected static String bearer(MvcResult authResult) throws Exception {
    String token = JsonPath.read(authResult.getResponse().getContentAsString(), "$.accessToken");
    return "Bearer " + token;
  }

  /** Extracts the raw refresh token from the Set-Cookie header. */
  protected static String refreshCookie(MvcResult result) {
    String header = result.getResponse().getHeader("Set-Cookie");
    if (header == null || !header.startsWith("refresh_token=")) {
      throw new AssertionError("No refresh_token cookie in response");
    }
    return header.substring("refresh_token=".length(), header.indexOf(';'));
  }
}
