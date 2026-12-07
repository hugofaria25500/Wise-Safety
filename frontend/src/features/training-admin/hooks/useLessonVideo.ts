import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { isApiError } from '@/api/api-error';
import type { LessonResponse } from '@/api/generated/model';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { uploadLessonVideo } from '../lib/video-upload';
import { useInvalidateCatalog, useRemoveVideo } from './useCatalogAdmin';

/** Uploading, replacing and removing the video of one lesson, with the upload progress. */
export function useLessonVideo(lesson: LessonResponse) {
  const { t } = useTranslation('trainingAdmin');
  const errorMessage = useErrorMessage();
  const invalidate = useInvalidateCatalog();
  const [percent, setPercent] = useState(0);

  const upload = useMutation({
    mutationFn: (file: File) => {
      setPercent(0);
      return uploadLessonVideo(lesson.id, file, setPercent);
    },
    onSuccess: async () => {
      toast.success(t('video.uploaded'));
      await invalidate();
    },
    onError: (error) => {
      // Failures outside the API (unreadable file, upload cut off) carry their error code as message.
      toast.error(errorMessage(isApiError(error) ? error : error.message));
    },
  });
  const remove = useRemoveVideo();

  return { upload, remove, percent };
}
