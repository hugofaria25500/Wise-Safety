-- The video of a lesson lives in object storage; the lesson keeps its key and size.
-- The duration (duration_seconds) is set when the video is attached.
alter table training_lessons
    add column video_key        varchar(200),
    add column video_size_bytes bigint;

alter table training_lessons
    add constraint ck_training_lessons_video check ((video_key is null) = (video_size_bytes is null)),
    add constraint ck_training_lessons_video_size check (video_size_bytes is null or video_size_bytes > 0);
