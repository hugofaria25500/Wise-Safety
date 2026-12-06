package pt.wisesafety.training;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.hibernate.annotations.BatchSize;
import pt.wisesafety.shared.persistence.BaseEntity;

/** A training scope (âmbito): an ordered list of modules, which other categories may share. */
@Entity
@Table(name = "training_categories")
class Category extends BaseEntity {

  @Column(nullable = false, length = 160)
  private String title;

  @Column(nullable = false, length = 2000)
  private String description;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private CategoryIcon icon;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private CategoryStatus status;

  @ElementCollection
  @BatchSize(size = 100)
  @CollectionTable(
      name = "training_category_modules",
      joinColumns = @JoinColumn(name = "category_id"))
  @OrderColumn(name = "position")
  @Column(name = "module_id", nullable = false)
  private List<UUID> moduleIds = new ArrayList<>();

  protected Category() {
    // for JPA
  }

  Category(
      String title,
      String description,
      CategoryIcon icon,
      CategoryStatus status,
      List<UUID> moduleIds) {
    update(title, description, icon, status, moduleIds);
  }

  final void update(
      String title,
      String description,
      CategoryIcon icon,
      CategoryStatus status,
      List<UUID> moduleIds) {
    this.title = title;
    this.description = description;
    this.icon = icon;
    this.status = status;
    this.moduleIds.clear();
    this.moduleIds.addAll(moduleIds);
  }

  String getTitle() {
    return title;
  }

  String getDescription() {
    return description;
  }

  CategoryIcon getIcon() {
    return icon;
  }

  CategoryStatus getStatus() {
    return status;
  }

  List<UUID> getModuleIds() {
    return List.copyOf(moduleIds);
  }
}
