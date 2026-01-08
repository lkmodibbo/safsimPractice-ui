import { Notify } from '@flexisaf/flexibull2';
import {
  CreateWeeklyAssessmentRequest,
  UpdateWeeklyAssessmentRequest,
  WeeklyAssessmentDto,
  WeeklyAssessmentRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useAssessmentSection = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [assessmentSection, setAssessmentSection] = useState<WeeklyAssessmentDto[]>([]);

  const postAssessmentSection = useCallback(async (payload: CreateWeeklyAssessmentRequest) => {
    setLoadingSave(true);
    try {
      const response = (await apiWrapper(() =>
        WeeklyAssessmentRestControllerService.createUsingPost9({
          request: payload,
        }),
      )) as WeeklyAssessmentDto;
      Notify(`Assessment section was saved successfully.`, {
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
  }, []);

  const putAssessmentSection = useCallback(
    async (payload: CreateWeeklyAssessmentRequest, assessmentId: string) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentRestControllerService.updateUsingPut8({
            assessmentId,
            request: payload,
          }),
        );

        Notify(`Assessment section was saved successfully.`, {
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

  const putBulkAssessmentSection = useCallback(
    async (payload: UpdateWeeklyAssessmentRequest[], callback?: () => void) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentRestControllerService.updateAllUsingPut({
            requests: payload,
          }),
        );

        Notify(`Assessment section order updated successfully`, {
          status: 'success',
          position: 'top-right',
        });
        callback?.();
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

  const fetchAssessmentSection = useCallback(
    async ({ subjectId, classLevelId }: { subjectId: string; classLevelId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentRestControllerService.getBySubjectUsingGet1({ subjectId, classLevelId }),
        );
        const sortedResponse = response?.sort((a, b) => {
          if ((a?.order || 0) > (b?.order || 0)) {
            return 1;
          }
          return -1;
        });

        setLoadingFetch(false);
        setAssessmentSection(sortedResponse);
        return { success: true, response: sortedResponse };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const deleteAssessmentSection = useCallback(async (assessmentId: string) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        WeeklyAssessmentRestControllerService.deleteUsingDelete8({
          id: assessmentId,
        }),
      );

      Notify(`Assessment section was deleted successfully.`, {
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
  }, []);

  return {
    loadingFetch,
    loadingSave,
    postAssessmentSection,
    fetchAssessmentSection,
    putAssessmentSection,
    deleteAssessmentSection,
    assessmentSection,
    putBulkAssessmentSection,
  };
};
