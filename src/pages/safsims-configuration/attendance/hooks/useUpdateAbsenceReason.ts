import { AbsenceReasonControllerService, AbsenceReasonRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateAbsenceReason = () => {
  const [loading, setLoading] = useState(false);

  const updateAbsenceReason = useCallback(
    async (id: string, request: AbsenceReasonRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() => AbsenceReasonControllerService.updateUsingPut({ id, request }));
        callback?.();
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
    updateAbsenceReason,
  };
};

export default useUpdateAbsenceReason;
