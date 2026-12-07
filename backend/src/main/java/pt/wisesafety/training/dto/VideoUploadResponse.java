package pt.wisesafety.training.dto;

import java.time.Instant;

/**
 * Where and how to send the file.
 *
 * @param uploadUrl presigned URL; send the file with an HTTP PUT and the same content type
 * @param key tells the server which upload to attach once the file is sent
 * @param expiresAt when the URL stops working
 */
public record VideoUploadResponse(String uploadUrl, String key, Instant expiresAt) {}
