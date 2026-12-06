package pt.wisesafety.training;

import pt.wisesafety.shared.error.NotFoundException;

/** 404 — the module does not exist. */
class ModuleNotFoundException extends NotFoundException {

  ModuleNotFoundException() {
    super("module.notFound", "Module not found.");
  }
}
