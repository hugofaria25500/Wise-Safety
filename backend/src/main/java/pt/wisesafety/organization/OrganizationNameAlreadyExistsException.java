package pt.wisesafety.organization;

import pt.wisesafety.shared.error.ConflictException;

/** 409 — another organization already has this name. */
class OrganizationNameAlreadyExistsException extends ConflictException {

  OrganizationNameAlreadyExistsException() {
    super("organization.nameAlreadyExists", "An organization with this name already exists.");
  }
}
