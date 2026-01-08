import { Notify } from '@flexisaf/flexibull2';
import { LessonPlanRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useLessonPlanDelete = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const deleteLessonPlan = useCallback(async (id: string, callback: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        LessonPlanRestControllerService.deleteLessonPlanUsingDelete({
          id,
        }),
      );
      setLoading(false);
      Notify('Lesson plan was deleted successfully.', { status: 'success' });
      callback?.();
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    deleteLessonPlan,
    isDeleting: loading,
  };
};

export default useLessonPlanDelete;
