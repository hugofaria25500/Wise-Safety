import type { CourseResponse, LessonResponse } from '@/api/generated/model';

/** Whether the lesson has its video. Trainees only see the lessons that do. */
export function hasVideo(lesson: LessonResponse): boolean {
  return lesson.videoSizeBytes != null && lesson.durationSeconds != null;
}

export function lessonsOfCourse(course: CourseResponse): LessonResponse[] {
  return course.modules.flatMap((module) => module.lessons);
}

/** How long the videos of these lessons last together, in seconds. */
export function totalSeconds(lessons: LessonResponse[]): number {
  return lessons.reduce((sum, lesson) => sum + (lesson.durationSeconds ?? 0), 0);
}

/** The ids in their new order, with `id` moved one place up (-1) or down (1). */
export function moveId(ids: string[], id: string, offset: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const moved = ids.filter((other) => other !== id);
  moved.splice(to, 0, id);
  return moved;
}
