import { Notify } from '@flexisaf/flexibull2';
import { CreateWeekRequest, WeekRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateWeek = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const createWeek = async (payload: CreateWeekRequest, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        WeekRestControllerService.createWeekUsingPost({
          request: payload,
        }),
      );
      setLoading(false);
      Notify('Lesson plan week created successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  };

  return {
    createWeek,
    loading,
  };
};

export default useCreateWeek;
