package com.example.app.shared.error;

import org.springframework.http.HttpStatus;

/** 409 — duplicate value or concurrent modification. */
public class ConflictException extends ApiException {

  public ConflictException(String code, String message) {
    super(HttpStatus.CONFLICT, code, message);
  }
}
