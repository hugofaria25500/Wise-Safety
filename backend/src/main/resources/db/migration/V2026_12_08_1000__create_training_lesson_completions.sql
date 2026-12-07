-- Which lessons each user has finished. One row per (user, lesson), so marking a lesson twice is a no-op.
create table training_lesson_completions
(
    user_id      uuid        not null,
    lesson_id    uuid        not null,
    completed_at timestamptz not null,
    constraint pk_training_lesson_completions primary key (user_id, lesson_id),
    constraint fk_training_lesson_completions_user_id foreign key (user_id) references users (id) on delete cascade,
    constraint fk_training_lesson_completions_lesson_id foreign key (lesson_id) references training_lessons (id) on delete cascade
);

create index idx_training_lesson_completions_lesson_id on training_lesson_completions (lesson_id);
