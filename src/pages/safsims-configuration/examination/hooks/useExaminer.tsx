import {
  AssignMadrasaExaminersRequest,
  ClassLevelLiteDto,
  MadrasaExamAssessmentRestControllerService,
  MadrasaExamClassLevelReadyInterfaceProjection,
  MadrasaExamRestControllerService,
  StaffLiteDto,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';

import { Notify } from '@flexisaf/flexibull2';
import { handleError } from 'utils/utils';

const useExaminer = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);

  const [list, setList] = useState<StaffLiteDto[]>([]);
  const [examinerClasslevels, setExaminerClasslevels] = useState<ClassLevelLiteDto[]>([]);
  const [readyCount, setReadyCount] = useState<MadrasaExamClassLevelReadyInterfaceProjection[]>([]);

  const postExaminer = useCallback(async (payload: AssignMadrasaExaminersRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.assignExaminersUsingPost({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Examiner saved successfully.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      return { success: false };
    }
  }, []);

  const fetchExaminer = useCallback(async (payload: { classLevelId: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.getExaminersUsingGet(payload),
      );
      setLoadingFetch(false);
      setList(response);
      return { success: true, response };
    } catch (error) {
      setLoadingFetch(false);
      setList([]);
      return { success: false };
    }
  }, []);

  const fetchExaminerClasslevels = useCallback(async ({ examinerId }: { examinerId: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamAssessmentRestControllerService.getClassesAssignedToExaminerUsingGet({
          examinerId,
        }),
      );
      setLoadingFetch(false);
      setExaminerClasslevels(response);
      return { success: true, response };
    } catch (error) {
      setLoadingFetch(false);
      handleError(error);
      setExaminerClasslevels([]);
      return { success: false };
    }
  }, []);

  const fetchExaminerReadyClassCount = useCallback(
    async (payload: { examinerId: string; termId: string }) => {
      setLoadingFetch(true);
      try {
        let response: MadrasaExamClassLevelReadyInterfaceProjection[] = [];
        const examinerResponse = await apiWrapper(() =>
          MadrasaExamAssessmentRestControllerService.getExaminerClassReadyCountsUsingGet({
            examinerId: payload.examinerId,
            termId: payload?.termId,
          }),
        );
        response = examinerResponse;

        setLoadingFetch(false);
        setReadyCount(response);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        handleError(error);
        setReadyCount([]);
        return { success: false };
      }
    },
    [],
  );

  return {
    postExaminer,
    loadingSave,
    fetchExaminer,
    loadingFetch,
    examinerList: list,
    examinerClasslevels,
    fetchExaminerClasslevels,
    fetchExaminerReadyClassCount,
    readyCount,
  };
};

export default useExaminer;
