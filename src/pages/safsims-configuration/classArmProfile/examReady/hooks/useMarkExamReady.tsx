import {
  MadrasaExamAssessmentRestControllerService,
  ToggleStudentExamReadinessRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { handleError } from 'utils/utils';

const useMarkExamReady = () => {
  const [loadingSave, setLoading] = useState(false);

  const putMarkExamReady = useCallback(async (payload: ToggleStudentExamReadinessRequest) => {
    setLoading(true);
    try {
      const response =
        await MadrasaExamAssessmentRestControllerService.toggleStudentExamReadinessUsingPut({
          request: payload,
        });
      setLoading(false);
      return { success: true };
    } catch (error) {
      handleError(error);
      setLoading(false);
      return { success: false };
    }
  }, []);

  return {
    putMarkExamReady,
    loadingSave,
  };
};

export default useMarkExamReady;
