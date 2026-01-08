import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import { school_id } from 'utils/constants';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

const useMessageStudent = () => {
  const [loading, setLoading] = useState(false);

  const messageStudent = useCallback(
    async (id: string, payload: FormData, callback?: () => void) => {
      setLoading(true);
      try {
        await httpClient.post(`/messages/student/${id}`, payload, {
          headers: {
            'X-TENANT-ID': school_id,
          },
        });
        callback?.();
        Notify('Message sent successfully.', { status: 'success' });
        return { success: true };
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    messageStudent,
  };
};

export default useMessageStudent;
