package com.example.app.devdata;

import com.example.app.project.ProjectService;
import com.example.app.project.dto.CreateProjectRequest;
import com.example.app.user.User;
import com.example.app.user.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Creates a demo account with sample projects on startup — <b>only in the {@code dev} profile</b>.
 * Runs once: skipped when the demo user already exists.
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
  private final ProjectService projectService;

  DevDataSeeder(UserService userService, ProjectService projectService) {
    this.userService = userService;
    this.projectService = projectService;
  }

  @Override
  public void run(ApplicationArguments args) {
    if (userService.findByEmail(DEMO_EMAIL).isPresent()) {
      return;
    }
    User demo = userService.register(DEMO_EMAIL, DEMO_PASSWORD, "Demo User");
    projectService.create(
        demo.getId(), new CreateProjectRequest("Website redesign", "New marketing website."));
    projectService.create(
        demo.getId(), new CreateProjectRequest("Mobile app", "iOS and Android app MVP."));
    projectService.create(demo.getId(), new CreateProjectRequest("Internal tools", null));
    log.info("Dev data created. Login with {} / {}", DEMO_EMAIL, DEMO_PASSWORD);
  }
}
