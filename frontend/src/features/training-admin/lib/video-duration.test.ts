import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readVideoDuration } from './video-duration';

type FakeVideo = HTMLVideoElement & { duration: number };

/** Replaces `document.createElement('video')` with a fake whose events the test fires by hand. */
// The typed `createElement` overload is flagged as deprecated; the spy needs the plain signature.
function stubVideo(): FakeVideo {
  const video = { duration: Number.NaN, preload: '', src: '' } as unknown as FakeVideo;
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  const original = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag: string) =>
    tag === 'video' ? video : original(tag),
  );
  return video;
}

describe('readVideoDuration', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:fake');
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const file = new File(['x'], 'clip.mp4', { type: 'video/mp4' });

  it('returns the rounded duration the browser reports', async () => {
    const video = stubVideo();
    const result = readVideoDuration(file);
    video.duration = 124.6;
    video.onloadedmetadata?.(new Event('loadedmetadata'));
    await expect(result).resolves.toBe(125);
  });

  it('works out the duration of a fragmented MP4 that reports none in its header', async () => {
    const video = stubVideo();
    const result = readVideoDuration(file);
    video.duration = Number.POSITIVE_INFINITY;
    video.onloadedmetadata?.(new Event('loadedmetadata'));
    expect(video.currentTime).toBeGreaterThan(1e9);
    video.duration = 312.2;
    video.ondurationchange?.(new Event('durationchange'));
    await expect(result).resolves.toBe(312);
  });

  it('rejects when the browser cannot read the file', async () => {
    const video = stubVideo();
    const result = readVideoDuration(file);
    video.onerror?.(new Event('error'));
    await expect(result).rejects.toThrow('lesson.video.unreadable');
  });
});
