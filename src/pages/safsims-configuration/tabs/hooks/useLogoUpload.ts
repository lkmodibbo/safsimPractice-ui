import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

const useLogoUpload = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const uploadSchoolLogo = useCallback(async (formData: FormData, callback?: () => void) => {
    setLoading(true);
    try {
      await httpClient.post(`/school-info/uploads/logo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setLoading(false);
      Notify('School logo uploaded succesfully', { position: 'top-right' });
      callback?.();
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  }, []);

  return {
    uploadSchoolLogo,
    logoLoading: loading,
  };
};

export default useLogoUpload;
