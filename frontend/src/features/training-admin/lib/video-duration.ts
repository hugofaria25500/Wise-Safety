const UNREADABLE = 'lesson.video.unreadable';

/** The length of a video file in whole seconds, read by the browser from the file itself. */
export function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const finish = (seconds: number | null) => {
      video.onloadedmetadata = null;
      video.ondurationchange = null;
      video.onerror = null;
      URL.revokeObjectURL(url);
      if (seconds === null) {
        reject(new Error(UNREADABLE));
      } else {
        resolve(Math.max(1, Math.round(seconds)));
      }
    };
    video.preload = 'metadata';
    video.onerror = () => {
      finish(null);
    };
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration)) {
        finish(video.duration);
        return;
      }
      // Fragmented MP4s (common in downloaded videos) carry no length in the header.
      // Seeking far past the end makes the browser work out the real duration.
      video.ondurationchange = () => {
        if (Number.isFinite(video.duration)) {
          finish(video.duration);
        }
      };
      video.currentTime = Number.MAX_SAFE_INTEGER;
    };
    video.src = url;
  });
}
