import { Notify } from '@flexisaf/flexibull2';
import { LessonPlanRestControllerService } from 'generated';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useLessonPlanApproval = (callback: () => void) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const approveLessonPlan = async (id: string) => {
    startLoading();

    try {
      await apiWrapper(() =>
        LessonPlanRestControllerService.approveLessonPlanUsingPost({
          id,
        }),
      );
      stopLoading();
      Notify('Lesson plan approved', { status: 'success' });
      callback();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };
  return {
    approvalLoader: loading,
    approveLessonPlan,
  };
};

export default useLessonPlanApproval;
