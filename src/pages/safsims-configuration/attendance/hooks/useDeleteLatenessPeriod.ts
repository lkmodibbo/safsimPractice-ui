import { LatenessPeriod, LatenessPeriodControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteLatenessPeriod = () => {
  const [loading, setLoading] = useState(false);

  const deleteLatenessPeriod = useCallback(
    async (id: string, callback?: (data: LatenessPeriod | any) => void) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          LatenessPeriodControllerService.deleteUsingDelete4({ id }),
        );
        callback?.(response);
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
    deleteLatenessPeriod,
  };
};

export default useDeleteLatenessPeriod;
