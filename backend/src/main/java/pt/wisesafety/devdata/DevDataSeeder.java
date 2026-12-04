package pt.wisesafety.devdata;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import pt.wisesafety.user.UserService;

/**
 * Creates a demo account on startup — <b>only in the {@code dev} profile</b>. Runs once: skipped
 * when the demo user already exists.
 *
 * <p>Login: {@value #DEMO_EMAIL} / {@value #DEMO_PASSWORD}
 */
@Component
@Profile("dev")
class DevDataSeeder implements ApplicationRunner {

  static final String DEMO_EMAIL = "demo@example.com";
  static final String DEMO_PASSWORD = "Password123!";

  private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

  private final UserService userService;

  DevDataSeeder(UserService userService) {
    this.userService = userService;
  }

  @Override
  public void run(ApplicationArguments args) {
    if (userService.findByEmail(DEMO_EMAIL).isPresent()) {
      return;
    }
    userService.register(DEMO_EMAIL, DEMO_PASSWORD, "Demo User");
    log.info("Dev data created. Login with {} / {}", DEMO_EMAIL, DEMO_PASSWORD);
  }
}
