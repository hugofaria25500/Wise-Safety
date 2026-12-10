-- Courses own their modules (ADR 0022): categories become courses, and a module belongs to exactly
-- one course instead of being shared through training_category_modules.
alter table training_categories rename to training_courses;
alter index training_categories_pkey rename to training_courses_pkey;
alter table training_courses rename constraint ck_training_categories_icon to ck_training_courses_icon;
alter table training_courses rename constraint ck_training_categories_status to ck_training_courses_status;

alter table training_modules add column course_id uuid;
alter table training_modules add column position integer;

-- A module that was in several categories stays in the oldest one, at its place there; the
-- positions are then renumbered from 0 in each course.
update training_modules m
set course_id = kept.category_id,
    position  = kept.new_position
from (select link.module_id,
             link.category_id,
             row_number() over (partition by link.category_id order by link.position) - 1 as new_position
      from training_category_modules link
      where link.category_id = (select first_link.category_id
                                from training_category_modules first_link
                                         join training_courses course on course.id = first_link.category_id
                                where first_link.module_id = link.module_id
                                order by course.created_at, course.id
                                limit 1)) kept
where m.id = kept.module_id;

-- A module in no category has no course: it goes, with its lessons (their video files stay in the
-- bucket; only test data exists, see ADR 0022).
delete from training_modules where course_id is null;

alter table training_modules alter column course_id set not null;
alter table training_modules alter column position set not null;
alter table training_modules
    add constraint fk_training_modules_course_id
        foreign key (course_id) references training_courses (id) on delete cascade;
alter table training_modules add constraint ck_training_modules_position check (position >= 0);
create index idx_training_modules_course_id_position on training_modules (course_id, position);

drop table training_category_modules;
