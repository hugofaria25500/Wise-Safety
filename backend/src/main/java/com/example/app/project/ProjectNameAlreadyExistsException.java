package com.example.app.project;

import com.example.app.shared.error.ConflictException;

/** 409 — the user already has a project with this name. */
class ProjectNameAlreadyExistsException extends ConflictException {

  ProjectNameAlreadyExistsException() {
    super("project.nameAlreadyExists", "You already have a project with this name.");
  }
}
