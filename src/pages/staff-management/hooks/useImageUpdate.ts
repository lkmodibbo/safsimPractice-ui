import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

const useImageUpdate = ({ staffId }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateImage = useCallback(
    async (formData: FormData, callback?: () => void) => {
      setLoading(true);
      try {
        await httpClient.post(`/staff/${staffId}/uploads/profile-pic`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        setLoading(false);
        Notify('Staff photo updated successfully', { position: 'top-right' });
        callback?.();
      } catch (error) {
        handleError(error);
        setLoading(false);
      }
    },
    [staffId],
  );

  const updateSignature = useCallback(
    async (formData: FormData, callback?: () => void) => {
      setLoading(true);
      try {
        await httpClient.post(`/staff/${staffId}/uploads/signature`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        setLoading(false);
        Notify('Staff signature updated successfully', { status: 'success' });
        callback?.();
      } catch (error) {
        handleError(error);
        setLoading(false);
      }
    },
    [staffId],
  );

  return {
    updateImage,
    updateSignature,
    imageLoading: loading,
  };
};

export default useImageUpdate;
