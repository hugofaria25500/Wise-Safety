package pt.wisesafety.shared.security;

import java.util.List;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.HandlerExceptionResolver;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import pt.wisesafety.user.Role;

/**
 * HTTP security. Deny by default: every endpoint needs a valid access token unless it is listed in
 * {@link #PUBLIC_POST} or {@link #PUBLIC_ANY}. See .claude/rules/security.md.
 */
@Configuration(proxyBeanMethods = false)
public class SecurityConfig {

  private static final String[] PUBLIC_POST = {
    "/api/v1/auth/register",
    "/api/v1/auth/login",
    "/api/v1/auth/refresh",
    "/api/v1/auth/logout",
    "/api/v1/auth/invitations/accept"
  };

  private static final String[] PUBLIC_ANY = {
    "/actuator/health/**",
    "/actuator/info",
    // Production runs actuator on an internal-only port (see application-prod.yml).
    "/actuator/prometheus",
    // API docs: disabled in production by springdoc config.
    "/v3/api-docs/**",
    "/swagger-ui/**",
    "/swagger-ui.html",
    "/error"
  };

  private static final String CONTENT_SECURITY_POLICY =
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; "
          + "object-src 'none'; frame-ancestors 'none'";

  @Bean
  SecurityFilterChain securityFilterChain(
      HttpSecurity http,
      JwtAuthenticationConverter jwtAuthenticationConverter,
      @Qualifier("handlerExceptionResolver") HandlerExceptionResolver exceptionResolver)
      throws Exception {
    // Send 401/403 through GlobalExceptionHandler so they are Problem Details too.
    AuthenticationEntryPoint problemEntryPoint =
        (request, response, ex) -> exceptionResolver.resolveException(request, response, null, ex);
    AccessDeniedHandler problemAccessDenied =
        (request, response, ex) -> exceptionResolver.resolveException(request, response, null, ex);

    return http
        // Stateless Bearer-token API: no session, no CSRF token needed (see security.md).
        .csrf(AbstractHttpConfigurer::disable)
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .cors(cors -> {})
        .authorizeHttpRequests(auth ->
            auth.requestMatchers(HttpMethod.POST, PUBLIC_POST)
                .permitAll()
                .requestMatchers(PUBLIC_ANY)
                .permitAll()
                // Everything under /admin is for WiseSafety staff only.
                .requestMatchers("/api/v1/admin/**")
                .hasRole(Role.ADMIN.name())
                // The training area is for trainees only: staff work in the admin area.
                .requestMatchers("/api/v1/training/**")
                .hasRole(Role.USER.name())
                .anyRequest()
                .authenticated())
        .oauth2ResourceServer(oauth ->
            oauth
                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                .authenticationEntryPoint(problemEntryPoint)
                .accessDeniedHandler(problemAccessDenied))
        .exceptionHandling(e ->
            e.authenticationEntryPoint(problemEntryPoint).accessDeniedHandler(problemAccessDenied))
        .headers(headers ->
            headers
                .contentSecurityPolicy(csp -> csp.policyDirectives(CONTENT_SECURITY_POLICY))
                .frameOptions(frame -> frame.deny())
                .referrerPolicy(referrer -> referrer.policy(ReferrerPolicy.NO_REFERRER)))
        .build();
  }

  @Bean
  CorsConfigurationSource corsConfigurationSource(SecurityProperties properties) {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(properties.cors().allowedOrigins());
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Correlation-Id"));
    config.setExposedHeaders(List.of("Location", "X-Correlation-Id"));
    // Needed so the browser sends the refresh-token cookie.
    config.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", config);
    return source;
  }

  /** BCrypt by default, with a prefix that allows upgrading the algorithm later. */
  @Bean
  PasswordEncoder passwordEncoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
  }

  @Bean
  WebMvcConfigurer currentUserIdWebConfig() {
    return new WebMvcConfigurer() {
      @Override
      public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(new CurrentUserIdArgumentResolver());
      }
    };
  }
}
