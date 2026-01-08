import { LessonPlanDtoRes, LessonPlanRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useOneGetLessonPlan = (id: string) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [lessonPlan, setPlan] = useState<LessonPlanDtoRes>();
  const fetchOneLessonPlan = useCallback(async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        LessonPlanRestControllerService.getLessonPlanUsingGet({ id }),
      );
      setPlan(data as LessonPlanDtoRes);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  }, [id, startLoading, stopLoading]);

  return {
    loading,
    lessonPlan,
    fetchOneLessonPlan,
  };
};

export default useOneGetLessonPlan;
