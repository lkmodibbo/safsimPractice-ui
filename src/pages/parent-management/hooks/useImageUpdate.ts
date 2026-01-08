import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient, { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useImageUpdate = ({ parentId }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateImage = useCallback(
    async (formData: FormData, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          httpClient.post(`/parents/${parentId}/uploads/profile-pic`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }),
        );
        setLoading(false);
        Notify('Photo updated succesfully', { position: 'top-right' });
        callback?.();
      } catch (error) {
        handleError(error);
        setLoading(false);
      }
    },
    [parentId],
  );

  return {
    updateImage,
    imageLoading: loading,
  };
};

export default useImageUpdate;
