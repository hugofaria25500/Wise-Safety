package pt.wisesafety.training;

import pt.wisesafety.shared.error.NotFoundException;

/** 404 — the lesson does not exist. */
class LessonNotFoundException extends NotFoundException {

  LessonNotFoundException() {
    super("lesson.notFound", "Lesson not found.");
  }
}
