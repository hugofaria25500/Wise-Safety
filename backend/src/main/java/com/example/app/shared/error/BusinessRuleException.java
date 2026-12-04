package com.example.app.shared.error;

import org.springframework.http.HttpStatus;

/** 422 — the request is valid but breaks a business rule. */
public class BusinessRuleException extends ApiException {

  public BusinessRuleException(String code, String message) {
    super(HttpStatus.UNPROCESSABLE_CONTENT, code, message);
  }
}
