package com.example.app.shared.error;

import org.springframework.http.HttpStatus;

/** 404 — the resource does not exist or the user may not see it. */
public class NotFoundException extends ApiException {

  public NotFoundException(String code, String message) {
    super(HttpStatus.NOT_FOUND, code, message);
  }
}
