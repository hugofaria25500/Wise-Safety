package pt.wisesafety.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pt.wisesafety.account.dto.AcceptInvitationRequest;
import pt.wisesafety.auth.AuthService.AuthResult;
import pt.wisesafety.auth.dto.AuthResponse;
import pt.wisesafety.auth.dto.LoginRequest;
import pt.wisesafety.auth.dto.RegisterRequest;

@Tag(name = "Auth")
@SecurityRequirements // public endpoints: no bearer token required
@RestController
@RequestMapping("/api/v1/auth")
class AuthController {

  private final AuthService service;
  private final RefreshCookieFactory cookies;

  AuthController(AuthService service, RefreshCookieFactory cookies) {
    this.service = service;
    this.cookies = cookies;
  }

  @Operation(operationId = "register", summary = "Create an account and log in")
  @ApiResponse(responseCode = "201", description = "Account created")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "409", description = "Email already used")
  @PostMapping("/register")
  ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
    AuthResult result = service.register(request);
    return ResponseEntity.created(URI.create("/api/v1/users/me"))
        .header(HttpHeaders.SET_COOKIE, cookies.create(result.refreshToken()).toString())
        .body(result.response());
  }

  @Operation(
      operationId = "acceptInvitation",
      summary = "Accept an invitation: choose a password, activate the account and log in")
  @ApiResponse(responseCode = "200", description = "Account activated and logged in")
  @ApiResponse(responseCode = "400", description = "Invalid input")
  @ApiResponse(responseCode = "410", description = "Link unknown, expired or already used")
  @PostMapping("/invitations/accept")
  ResponseEntity<AuthResponse> acceptInvitation(
      @Valid @RequestBody AcceptInvitationRequest request) {
    return withCookie(service.acceptInvitation(request));
  }

  @Operation(operationId = "login", summary = "Log in with email and password")
  @ApiResponse(responseCode = "200", description = "Logged in")
  @ApiResponse(responseCode = "401", description = "Invalid credentials")
  @PostMapping("/login")
  ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
    return withCookie(service.login(request));
  }

  @Operation(
      operationId = "refreshSession",
      summary = "Get a new access token using the refresh-token cookie")
  @ApiResponse(responseCode = "200", description = "New tokens issued")
  @ApiResponse(responseCode = "401", description = "Refresh token missing, expired or revoked")
  @PostMapping("/refresh")
  ResponseEntity<AuthResponse> refresh(
      @CookieValue(name = RefreshCookieFactory.NAME, required = false) @Nullable String token) {
    if (token == null || token.isBlank()) {
      throw new InvalidRefreshTokenException();
    }
    return withCookie(service.refresh(token));
  }

  @Operation(
      operationId = "logout",
      summary = "Log out: revoke the refresh token and clear the cookie")
  @ApiResponse(responseCode = "204", description = "Logged out")
  @PostMapping("/logout")
  ResponseEntity<Void> logout(
      @CookieValue(name = RefreshCookieFactory.NAME, required = false) @Nullable String token) {
    if (token != null && !token.isBlank()) {
      service.logout(token);
    }
    return ResponseEntity.status(HttpStatus.NO_CONTENT)
        .header(HttpHeaders.SET_COOKIE, cookies.clear().toString())
        .build();
  }

  private ResponseEntity<AuthResponse> withCookie(AuthResult result) {
    return ResponseEntity.ok()
        .header(HttpHeaders.SET_COOKIE, cookies.create(result.refreshToken()).toString())
        .body(result.response());
  }
}
