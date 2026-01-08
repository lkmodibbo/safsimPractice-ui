import { AbsenceReasonControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteAbsenceReason = () => {
  const [loading, setLoading] = useState(false);

  const deleteAbsenceReason = useCallback(async (id: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => AbsenceReasonControllerService.deleteUsingDelete({ id }));
      callback?.();
      return { success: true };
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    deleteAbsenceReason,
  };
};

export default useDeleteAbsenceReason;
