package pt.wisesafety.training;

import pt.wisesafety.shared.error.BusinessRuleException;

/** 422 — a module can't be deleted while a category includes it. */
class ModuleInUseException extends BusinessRuleException {

  ModuleInUseException() {
    super("module.inUse", "This module is still part of a category.");
  }
}
