import { LessonPlanDtoRes, LessonPlanRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type DownloadRequestPayload = {
  approverId?: string | undefined;
  armId?: string | undefined;
  classLevelId?: string | undefined;
  creatorId?: string | undefined;
  search?: string | undefined;
  status?: 'APPROVED' | 'CHANGE_REQUESTED' | 'DRAFT' | 'IN_REVIEW' | undefined;
  subjectId?: string | undefined;
  termId?: string | undefined;
  weekId?: string | undefined;
};

const useLessonPlansDownload = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [lessonPlans, setLessonPlans] = useState<LessonPlanDtoRes[]>([]);

  const downloadLesssonPlan = useCallback(async (payload: DownloadRequestPayload) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        LessonPlanRestControllerService.downloadLessonPlansUsingGet(payload),
      );
      setLessonPlans(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setLessonPlans([]);
      handleError(error);
    }
  }, []);

  return {
    loading,
    lessonPlans,
    downloadLesssonPlan,
  };
};

export default useLessonPlansDownload;
