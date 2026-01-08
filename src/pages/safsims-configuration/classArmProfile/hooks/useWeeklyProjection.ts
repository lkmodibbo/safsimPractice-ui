import { Notify } from '@flexisaf/flexibull2';
import {
  CreateWeeklyProjectionRequest,
  DuplicateWeeklyAssessmentRequest,
  DuplicateWeeklyProjectionRequest,
  UpdateWeeklyProjectionRequest,
  WeeklyAssessmentRestControllerService,
  WeeklyProjectionDto,
  WeeklyProjectionRestControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export const useWeeklyProjection = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [weeklyConfig, setWeeklyConfig] = useState<WeeklyProjectionDto[]>([]);

  const postWeeklyConfig = useCallback(async (payload: CreateWeeklyProjectionRequest[]) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        WeeklyProjectionRestControllerService.createUsingPost10({
          request: payload,
        }),
      );
      Notify(`Weekly config was saved successfully.`, {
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

  const putWeeklyConfig = useCallback(async (payload: UpdateWeeklyProjectionRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        WeeklyProjectionRestControllerService.updateUsingPut9({
          request: payload,
        }),
      );
      Notify(`Weekly config was saved successfully.`, {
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

  const fetchWeeklyConfig = useCallback(
    async ({ subjectId, classLevelId }: { subjectId: string; classLevelId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyProjectionRestControllerService?.getBySubjectUsingGet2({ subjectId, classLevelId }),
        );

        const sortedResponse = response?.sort((a, b) => {
          if ((a?.order || '') < (b?.order || '')) {
            return -1;
          }
          if ((a?.order || '') > (b?.order || '')) {
            return 1;
          }
          return 0;
        });
        setLoadingFetch(false);
        setWeeklyConfig(sortedResponse);
        return { success: true, response: sortedResponse };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        return { success: false, response: [] };
      }
    },
    [],
  );

  const postImportWeeklyConfig = useCallback(async (payload: DuplicateWeeklyProjectionRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        WeeklyProjectionRestControllerService.duplicateUsingPost3({
          request: payload,
        }),
      );
      Notify(`Weekly config is imported successfully.`, {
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

  const postImportAssessmentConfig = useCallback(
    async (payload: DuplicateWeeklyAssessmentRequest) => {
      setLoadingSave(true);
      try {
        const response = await apiWrapper(() =>
          WeeklyAssessmentRestControllerService.duplicateUsingPost2({
            request: payload,
          }),
        );
        Notify(`Weekly config is imported successfully.`, {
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

  return {
    loadingFetch,
    loadingSave,
    postWeeklyConfig,
    fetchWeeklyConfig,
    weeklyConfig,
    putWeeklyConfig,
    postImportWeeklyConfig,
    postImportAssessmentConfig,
  };
};
