package com.example.app.project;

import com.example.app.shared.error.NotFoundException;

/** 404 — the project does not exist or belongs to another user. */
class ProjectNotFoundException extends NotFoundException {

  ProjectNotFoundException() {
    super("project.notFound", "Project not found.");
  }
}
