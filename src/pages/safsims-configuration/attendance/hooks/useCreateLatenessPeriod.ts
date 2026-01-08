import { LatenessPeriod, LatenessPeriodControllerService, LatenessPeriodDto } from 'generated'; // Assuming 'generated' contains these. Adjust as per your actual generated client.
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client'; // Assuming apiWrapper and handleError are correctly imported
import { handleError } from 'utils/utils';

const useCreateLatenessPeriod = () => {
  const [loading, setLoading] = useState(false);

  const createLatenessPeriod = useCallback(
    async (
      latenessPeriodDto: LatenessPeriodDto,
      callback?: (data: LatenessPeriod | any) => void,
    ) => {
      setLoading(true);
      try {
        const response = await apiWrapper(() =>
          LatenessPeriodControllerService.createUsingPost4({ latenessPeriodDto }),
        );
        callback?.(response); // Pass the response data to the callback
        return { success: true }; // Return success and data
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
    createLatenessPeriod,
  };
};

export default useCreateLatenessPeriod;
