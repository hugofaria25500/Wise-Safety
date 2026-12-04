package pt.wisesafety.email;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Email settings under {@code app.mail.*}. SMTP itself is configured under {@code spring.mail.*}.
 *
 * @param from sender, e.g. {@code WiseSafety <no-reply@wisesafety.pt>}
 * @param dailyLimit most emails sent per UTC day; stays under the provider's free quota (ADR 0007)
 * @param batchSize most emails sent per run of the scheduled sender
 */
@Validated
@ConfigurationProperties("app.mail")
record EmailProperties(@NotBlank String from, @Positive int dailyLimit, @Positive int batchSize) {}
