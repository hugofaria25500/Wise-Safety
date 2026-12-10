package pt.wisesafety.training;

import pt.wisesafety.shared.error.NotFoundException;

/** 404 — the course does not exist. */
class CourseNotFoundException extends NotFoundException {

  CourseNotFoundException() {
    super("course.notFound", "Course not found.");
  }
}
