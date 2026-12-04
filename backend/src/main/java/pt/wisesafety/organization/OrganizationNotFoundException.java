package pt.wisesafety.organization;

import pt.wisesafety.shared.error.NotFoundException;

/** 404 — the organization does not exist. */
class OrganizationNotFoundException extends NotFoundException {

  OrganizationNotFoundException() {
    super("organization.notFound", "Organization not found.");
  }
}
