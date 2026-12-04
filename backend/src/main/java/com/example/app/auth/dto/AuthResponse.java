package com.example.app.auth.dto;

import com.example.app.user.dto.UserResponse;

/**
 * Returned by register/login/refresh. The refresh token is NOT here: it travels only in an httpOnly
 * cookie.
 *
 * @param accessToken JWT to send as {@code Authorization: Bearer <token>}
 * @param expiresIn seconds until the access token expires
 */
public record AuthResponse(
    String accessToken, String tokenType, long expiresIn, UserResponse user) {}
