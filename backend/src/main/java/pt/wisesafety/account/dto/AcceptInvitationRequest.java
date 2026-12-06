package pt.wisesafety.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AcceptInvitationRequest(
    @NotBlank(message = "auth.token.required") @Size(max = 200, message = "auth.token.invalid")
        String token,
    @NotBlank(message = "auth.password.required")
        @Size(min = 8, max = 128, message = "auth.password.length")
        String password) {}
