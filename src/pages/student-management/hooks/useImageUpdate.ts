import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

const useImageUpdate = ({ studentId }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateImage = useCallback(
    async (formData: FormData, callback?: () => void) => {
      setLoading(true);
      try {
        await httpClient.post(
          `/students/${encodeURIComponent(studentId)}/uploads/profile-pic`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              // 'X-TENANT-ID': `${school_id}`,
            },
          },
        );
        setLoading(false);
        Notify('Student photo updated succesfully', { position: 'top-right' });
        callback?.();
      } catch (error) {
        handleError(error);
        setLoading(false);
      }
    },
    [studentId],
  );

  return {
    updateImage,
    imageLoading: loading,
  };
};

export default useImageUpdate;
