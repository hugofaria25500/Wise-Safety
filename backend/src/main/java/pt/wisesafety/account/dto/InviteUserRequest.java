package pt.wisesafety.account.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

public record InviteUserRequest(
    @NotBlank(message = "user.email.required")
        @Email(message = "user.email.invalid")
        @Size(max = 254, message = "user.email.tooLong")
        String email,
    @NotBlank(message = "user.displayName.required")
        @Size(max = 100, message = "user.displayName.tooLong")
        String displayName,
    @Nullable UUID organizationId,
    @NotBlank(message = "user.language.required")
        @Pattern(regexp = "pt-PT|en", message = "user.language.invalid")
        String language) {}
