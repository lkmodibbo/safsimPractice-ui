import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

const useSignatureUpload = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const uploadSignature = useCallback(async (formData: FormData, callback?: () => void) => {
    setLoading(true);
    try {
      await httpClient.post(`/school-info/uploads/principal-signature`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setLoading(false);
      Notify("Principal's signature uploaded succesfully", { position: 'top-right' });
      callback?.();
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  }, []);

  return {
    uploadSignature,
    signatureLoading: loading,
  };
};

export default useSignatureUpload;
