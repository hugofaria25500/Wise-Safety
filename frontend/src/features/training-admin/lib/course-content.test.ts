import type { LessonResponse } from '@/api/generated/model';
import { hasVideo, moveId, totalSeconds } from './course-content';

function lesson(overrides: Partial<LessonResponse> = {}): LessonResponse {
  return {
    id: 'lesson',
    moduleId: 'module',
    position: 0,
    title: 'Lesson',
    description: '',
    durationSeconds: null,
    videoSizeBytes: null,
    createdAt: '2026-12-10T10:00:00Z',
    updatedAt: '2026-12-10T10:00:00Z',
    version: 0,
    ...overrides,
  };
}

describe('course content', () => {
  it('moves an id one place up or down', () => {
    expect(moveId(['a', 'b', 'c'], 'c', -1)).toEqual(['a', 'c', 'b']);
    expect(moveId(['a', 'b', 'c'], 'a', 1)).toEqual(['b', 'a', 'c']);
  });

  it('leaves the order alone when the id cannot move that way', () => {
    expect(moveId(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
    expect(moveId(['a', 'b'], 'b', 1)).toEqual(['a', 'b']);
    expect(moveId(['a', 'b'], 'x', 1)).toEqual(['a', 'b']);
  });

  it('knows which lessons have a video and how long they last together', () => {
    const lessons = [
      lesson({ durationSeconds: 90, videoSizeBytes: 1000 }),
      lesson(),
      lesson({ durationSeconds: 30, videoSizeBytes: 500 }),
    ];

    expect(lessons.map(hasVideo)).toEqual([true, false, true]);
    expect(totalSeconds(lessons)).toBe(120);
  });
});
