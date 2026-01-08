import { Notify } from '@flexisaf/flexibull2';
import { WeekRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useWeekDelete = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const deleteWeek = useCallback(async (weekId: string, callback: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        WeekRestControllerService.deleteWeekUsingDelete({
          weekId,
        }),
      );
      setLoading(false);
      Notify('Lesson plan week deleted successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    deleteWeek,
    isDeleting: loading,
  };
};

export default useWeekDelete;
