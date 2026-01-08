import { Notify } from '@flexisaf/flexibull2';
import {
  MadrasaExamAssessmentRestControllerService,
  MadrasaExamAttemptHistoryResponse,
  MadrasaExamAttemptRequest,
  MadrasaExamAttemptResponse,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useExaminerAssessment = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [examHistory, setExamHistory] = useState<MadrasaExamAttemptHistoryResponse>();
  const [assessment, setAssessment] = useState<MadrasaExamAttemptResponse>();

  const postExaminerAssessment = useCallback(async (payload: MadrasaExamAttemptRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamAssessmentRestControllerService.attemptExamUsingPost({
          request: payload,
        }),
      );
      setLoadingSave(false);
      Notify('Examiner assessment saved successfully.');
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingSave(false);
      return { success: false };
    }
  }, []);

  const fetchStudentHistory = useCallback(
    async (payload: { studentId: string; subjectId: string }) => {
      setLoadingHistory(true);
      try {
        const response = await apiWrapper(() =>
          MadrasaExamAssessmentRestControllerService.getAttemptHistoryUsingGet(payload),
        );
        setLoadingHistory(false);
        setExamHistory(response);
        return { success: true, response };
      } catch (error) {
        handleError(error);
        setLoadingHistory(false);
        setExamHistory(undefined);
        return { success: false };
      }
    },
    [],
  );

  const fetchStudentAssessment = useCallback(async (payload: { attemptId: string }) => {
    setLoadingAssessment(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamAssessmentRestControllerService.getAttemptUsingGet(payload),
      );
      setLoadingAssessment(false);
      setAssessment(response);
      return { success: true, response };
    } catch (error) {
      handleError(error);
      setLoadingAssessment(false);
      setAssessment(undefined);
      return { success: false };
    }
  }, []);

  return {
    loadingSave,
    postExaminerAssessment,
    loadingHistory,
    examHistory,
    fetchStudentHistory,
    assessment,
    loadingAssessment,
    fetchStudentAssessment,
  };
};

export default useExaminerAssessment;
