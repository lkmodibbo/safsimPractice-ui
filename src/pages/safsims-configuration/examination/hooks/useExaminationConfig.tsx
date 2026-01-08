import {
  CreateMadrasaExamRequest,
  DuplicateMadrasaExamRequest,
  MadrasaExamDto,
  MadrasaExamLiteResponse,
  MadrasaExamRestControllerService,
  UpdateMadrasaExamRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';

import { Notify } from '@flexisaf/flexibull2';
import { handleError } from 'utils/utils';

const useExaminationConfig = () => {
  const [loadingSave, setLoadingSave] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(false);

  const [list, setList] = useState<MadrasaExamLiteResponse[]>([]);
  const [examConfig, setExamConfig] = useState<MadrasaExamDto>();

  const postExamSubjectConfig = useCallback(async (payload: CreateMadrasaExamRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.createMadrasaExamUsingPost({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Exam configuration saved successfully.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  const patchExamSubjectConfig = useCallback(async (payload: UpdateMadrasaExamRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.updateMadrasaExamUsingPatch({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Exam configuration is successfully updated.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  const deleteExamSubjectConfig = useCallback(async (payload: { examId: string }) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.deleteExamUsingDelete1({ examId: payload.examId }),
      );
      setLoadingSave(false);
      Notify('Exam configuration is successfully deleted.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  const fetchExamSubjectConfig = useCallback(async (payload: { examId: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.getMadrasaExamUsingGet({ examId: payload.examId }),
      );
      setLoadingFetch(false);
      setExamConfig(response);
      return { success: true, response };
    } catch (error) {
      setExamConfig(undefined);
      setLoadingFetch(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  const fetchExamsBySubjectId = useCallback(
    async (payload: { subjectId: string; search?: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          MadrasaExamRestControllerService.filterExamsUsingGet(payload),
        );
        setLoadingFetch(false);
        setList(response);
        return { success: true, response };
      } catch (error) {
        setLoadingFetch(false);
        setList([]);
        handleError(error);
        return { success: false };
      }
    },
    [],
  );

  const fetchExamSubjects = useCallback(async (payload: { examId: string }) => {
    setLoadingFetch(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.getMadrasaExamUsingGet({ examId: payload.examId }),
      );
      setLoadingFetch(false);
      return { success: true, response };
    } catch (error) {
      setLoadingFetch(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  const toggleReadiness = useCallback(async () => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.toggleStudentsAlwaysReadyUsingPut(),
      );
      setLoadingSave(false);
      Notify('All students would be marked ready for exam by default.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  const postImportExamExubjectConfig = useCallback(async (payload: DuplicateMadrasaExamRequest) => {
    setLoadingSave(true);
    try {
      const response = await apiWrapper(() =>
        MadrasaExamRestControllerService.duplicateUsingPost1({ request: payload }),
      );
      setLoadingSave(false);
      Notify('Exam configuration saved successfully.');
      return { success: true, response };
    } catch (error) {
      setLoadingSave(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  return {
    postExamSubjectConfig,
    patchExamSubjectConfig,
    loadingSave,
    fetchExamsBySubjectId,
    fetchExamSubjects,
    loadingFetch,
    examList: list,
    toggleReadiness,
    fetchExamSubjectConfig,
    deleteExamSubjectConfig,
    examConfig,
    postImportExamExubjectConfig,
  };
};

export default useExaminationConfig;
