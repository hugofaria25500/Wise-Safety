package pt.wisesafety.training.dto;

import java.time.Instant;

/** A temporary link the player streams the video from. */
public record PlaybackResponse(String url, Instant expiresAt) {}
