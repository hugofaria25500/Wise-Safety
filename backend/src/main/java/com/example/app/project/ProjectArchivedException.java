package com.example.app.project;

import com.example.app.shared.error.BusinessRuleException;

/** 422 — archived projects are read-only. */
class ProjectArchivedException extends BusinessRuleException {

  ProjectArchivedException() {
    super("project.archived", "Archived projects cannot be changed.");
  }
}
