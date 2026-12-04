package pt.wisesafety.organization;

import pt.wisesafety.shared.error.BusinessRuleException;

/** 422 — an organization can't be deleted while users belong to it. */
class OrganizationHasUsersException extends BusinessRuleException {

  OrganizationHasUsersException() {
    super("organization.hasUsers", "This organization still has users.");
  }
}
