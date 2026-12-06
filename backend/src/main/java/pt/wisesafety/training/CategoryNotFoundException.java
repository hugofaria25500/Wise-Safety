package pt.wisesafety.training;

import pt.wisesafety.shared.error.NotFoundException;

/** 404 — the category does not exist. */
class CategoryNotFoundException extends NotFoundException {

  CategoryNotFoundException() {
    super("category.notFound", "Category not found.");
  }
}
