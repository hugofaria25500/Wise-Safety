/** The length of a video file in whole seconds, read by the browser from the file itself. */
export function readVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const done = () => {
      URL.revokeObjectURL(url);
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      done();
      resolve(Math.max(1, Math.round(video.duration)));
    };
    video.onerror = () => {
      done();
      reject(new Error('lesson.video.unreadable'));
    };
    video.src = url;
  });
}
