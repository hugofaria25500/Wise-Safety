package pt.wisesafety.project;

import pt.wisesafety.shared.error.ConflictException;

/** 409 — the user already has a project with this name. */
class ProjectNameAlreadyExistsException extends ConflictException {

  ProjectNameAlreadyExistsException() {
    super("project.nameAlreadyExists", "You already have a project with this name.");
  }
}
