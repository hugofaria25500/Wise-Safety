package pt.wisesafety.user;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import pt.wisesafety.support.IntegrationTest;

class UserControllerIT extends IntegrationTest {

  @Test
  void meReturnsTheAuthenticatedUser() throws Exception {
    String email = uniqueEmail();
    String bearer = bearer(register(email));

    mockMvc
        .perform(get("/api/v1/users/me").header("Authorization", bearer))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.email").value(email))
        .andExpect(jsonPath("$.role").value("USER"))
        .andExpect(jsonPath("$.passwordHash").doesNotExist());
  }

  @Test
  void meWithoutTokenReturns401() throws Exception {
    mockMvc
        .perform(get("/api/v1/users/me"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("auth.unauthorized"));
  }
}
