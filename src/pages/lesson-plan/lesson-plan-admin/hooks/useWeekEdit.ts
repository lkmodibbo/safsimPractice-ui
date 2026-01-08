import { Notify } from '@flexisaf/flexibull2';
import { WeekDto, WeekRestControllerService } from 'generated';
import { useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useWeekEdit = () => {
  const [editLoading, setEditLoading] = useState<boolean>(false);

  const editWeek = async (payload: WeekDto, callback: () => void) => {
    setEditLoading(true);
    try {
      await apiWrapper(() =>
        WeekRestControllerService.updateWeekUsingPut({
          request: payload,
        }),
      );
      setEditLoading(false);
      Notify('Lesson plan week updated successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setEditLoading(false);
      handleError(error);
    }
  };

  return {
    editWeek,
    editLoading,
  };
};

export default useWeekEdit;
