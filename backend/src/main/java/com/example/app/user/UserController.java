package com.example.app.user;

import com.example.app.shared.security.CurrentUserId;
import com.example.app.user.dto.UserResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Users")
@RestController
@RequestMapping("/api/v1/users")
class UserController {

  private final UserService service;

  UserController(UserService service) {
    this.service = service;
  }

  @Operation(operationId = "getCurrentUser", summary = "Get the profile of the authenticated user")
  @GetMapping("/me")
  UserResponse me(@CurrentUserId UUID userId) {
    return service.getProfile(userId);
  }
}
