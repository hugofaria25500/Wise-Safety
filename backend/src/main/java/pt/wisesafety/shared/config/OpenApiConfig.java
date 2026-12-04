package pt.wisesafety.shared.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springdoc.core.utils.SpringDocUtils;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import pt.wisesafety.shared.security.CurrentUserId;

/**
 * OpenAPI metadata. The spec at /v3/api-docs is the contract the frontend client is generated from
 * (see /sync-api).
 */
@Configuration(proxyBeanMethods = false)
public class OpenApiConfig {

  private static final String BEARER = "bearerAuth";

  static {
    // The current user id is resolved from the token, not sent by the client.
    SpringDocUtils.getConfig().addAnnotationsToIgnore(CurrentUserId.class);
  }

  @Bean
  OpenAPI openApi() {
    return new OpenAPI()
        .info(
            new Info()
                .title("WiseSafety API")
                .version("v1")
                .description("REST API of the WiseSafety website and training area."))
        .components(
            new Components()
                .addSecuritySchemes(
                    BEARER,
                    new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")))
        .addSecurityItem(new SecurityRequirement().addList(BEARER));
  }
}
