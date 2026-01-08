import { Notify } from '@flexisaf/flexibull2';
import { ExamRestControllerService, UpdateExamRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface IOptionParam {
  id?: string;
  text?: string;
  correct?: boolean;
}

interface IParams {
  callback?: () => void;
  updatePaperRequest: UpdateExamRequest;
}

const useExamPut = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateExam = useCallback(async ({ callback, updatePaperRequest }: IParams) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExamRestControllerService.updateExamUsingPut({
          updatePaperRequest,
        }),
      );
      setLoading(false);
      callback?.();
      Notify('Exam updated successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isUpdatingExam: loading,
    updateExam,
  };
};

export default useExamPut;
