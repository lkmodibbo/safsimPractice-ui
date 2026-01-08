import { Notify } from '@flexisaf/flexibull2';
import {
  CreateWeeklyAssessmentQuestionRequest,
  UpdateWeeklyAssessmentQuestionRequest,
  WeeklyAssessmentQuestionDto,
  WeeklyAssessmentQuestionRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAssessmentQuestion = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [assessmentQuestion, setAssessmentQuestion] = useState<WeeklyAssessmentQuestionDto[]>([]);

  const postAssessmentQuestion = useCallback(
    async (payload: CreateWeeklyAssessmentQuestionRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentQuestionRestControllerService.createUsingPost8({
            request: payload,
          }),
        );
        Notify(`Assessment question was saved successfully.`, {
          status: 'success',
          position: 'top-right',
        });
        setLoadingSave(false);
        return { success: true, response };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false, error };
      }
    },
    [],
  );

  const putAssessmentQuestion = useCallback(
    async (payload: UpdateWeeklyAssessmentQuestionRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentQuestionRestControllerService.updateUsingPut7({
            request: payload,
          }),
        );
        Notify(`Assessment question was saved successfully.`, {
          status: 'success',
          position: 'top-right',
        });
        setLoadingSave(false);
        return { success: true, response };
      } catch (error) {
        setLoadingSave(false);
        handleError(error);
        return { success: false, error };
      }
    },
    [],
  );

  const fetchAssessmentQuestion = useCallback(
    async ({ weeklyAssessmentId }: { weeklyAssessmentId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentQuestionRestControllerService.getAllByAssessmentIdUsingGet({
            weeklyAssessmentId,
          }),
        );

        const sortedResponse = response?.sort((a, b) => {
          if (
            (a?.weekly_assessment_question_order || 0) > (b?.weekly_assessment_question_order || 0)
          ) {
            return 1;
          } else {
            return -1;
          }
        });

        setLoadingFetch(false);
        setAssessmentQuestion(sortedResponse);
        return { success: true, response: sortedResponse };
      } catch (error) {
        setLoadingFetch(false);
        setAssessmentQuestion([]);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const deletAssessmentQuestion = useCallback(async (question_id: string) => {
    setLoadingDelete(true);
    try {
      const response = await apiWrapper(() =>
        WeeklyAssessmentQuestionRestControllerService.deleteUsingDelete7({
          id: question_id,
        }),
      );
      Notify(`Assessment question was successfully deleted.`, {
        status: 'success',
        position: 'top-right',
      });
      setLoadingDelete(false);
      return { success: true, response };
    } catch (error) {
      setLoadingDelete(false);
      handleError(error);
      return { success: false, error };
    }
  }, []);

  return {
    loadingFetch,
    loadingSave,
    loadingDelete,
    postAssessmentQuestion,
    putAssessmentQuestion,
    fetchAssessmentQuestion,
    assessmentQuestion,
    deletAssessmentQuestion,
  };
};
