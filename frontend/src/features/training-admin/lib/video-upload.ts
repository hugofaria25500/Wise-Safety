import type { LessonResponse } from '@/api/generated/model';
import {
  completeVideoUpload,
  startVideoUpload,
} from '@/api/generated/lesson-videos-admin/lesson-videos-admin';

import { readVideoDuration } from './video-duration';

export const VIDEO_TYPE = 'video/mp4';

/** Sends the file straight to the storage. Uses XHR because fetch can't report upload progress. */
export function putFile(
  url: string,
  file: File,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('PUT', url);
    request.setRequestHeader('Content-Type', VIDEO_TYPE);
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error('lesson.video.uploadFailed'));
    };
    request.onerror = () => {
      reject(new Error('lesson.video.uploadFailed'));
    };
    request.send(file);
  });
}

/**
 * The whole upload: read the length, get an upload URL, send the file, attach it to the lesson.
 * Nothing is attached unless every step worked.
 */
export async function uploadLessonVideo(
  lessonId: string,
  file: File,
  onProgress: (percent: number) => void,
): Promise<LessonResponse> {
  if (file.type !== VIDEO_TYPE) throw new Error('lesson.video.notMp4');
  const durationSeconds = await readVideoDuration(file);
  const target = await startVideoUpload(lessonId, {
    contentType: VIDEO_TYPE,
    sizeBytes: file.size,
  });
  await putFile(target.uploadUrl, file, onProgress);
  return completeVideoUpload(lessonId, { key: target.key, durationSeconds });
}
