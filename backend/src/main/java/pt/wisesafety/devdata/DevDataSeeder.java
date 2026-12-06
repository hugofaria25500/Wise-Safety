package pt.wisesafety.devdata;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import pt.wisesafety.user.Role;
import pt.wisesafety.user.UserService;

/**
 * Creates demo accounts on startup — <b>only in the {@code dev} profile</b>. Each is skipped when
 * it already exists.
 *
 * <p>Trainee: {@value #DEMO_EMAIL} / {@value #DEMO_PASSWORD}. Admin: {@value #ADMIN_EMAIL} /
 * {@value #DEMO_PASSWORD}
 */
@Component
@Profile("dev")
class DevDataSeeder implements ApplicationRunner {

  static final String DEMO_EMAIL = "demo@example.com";
  static final String ADMIN_EMAIL = "admin@example.com";
  static final String DEMO_PASSWORD = "Password123!";

  private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

  private final UserService userService;

  DevDataSeeder(UserService userService) {
    this.userService = userService;
  }

  @Override
  public void run(ApplicationArguments args) {
    createIfMissing(DEMO_EMAIL, "Demo User", Role.USER);
    createIfMissing(ADMIN_EMAIL, "Demo Admin", Role.ADMIN);
    createIfMissing("ana@example.com", "Ana Exemplo", Role.USER);
    createIfMissing("bruno@example.com", "Bruno Teste", Role.USER);
    createIfMissing("carla@example.com", "Carla Modelo", Role.USER);
  }

  private void createIfMissing(String email, String displayName, Role role) {
    if (userService.findByEmail(email).isEmpty()) {
      userService.register(email, DEMO_PASSWORD, displayName, role);
      log.info("Dev account created: {} / {} ({})", email, DEMO_PASSWORD, role);
    }
  }
}
