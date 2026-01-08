import { Notify } from '@flexisaf/flexibull2';
import { LessonPlanChangeRequest, LessonPlanRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useLessonPlanRefusal = (callback: () => void) => {
  const { loading, startLoading, stopLoading } = useLoading();

  const rejectLessonPlan = async (lessonPlanChangeRequest: LessonPlanChangeRequest) => {
    startLoading();
    try {
      await apiWrapper(() =>
        LessonPlanRestControllerService.requestChangesForLessonPlanUsingPost({
          lessonPlanChangeRequest,
        }),
      );
      stopLoading();
      Notify('Your request has been sent out.', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  return {
    refusalBtnLoader: loading,
    rejectLessonPlan,
  };
};

export default useLessonPlanRefusal;
