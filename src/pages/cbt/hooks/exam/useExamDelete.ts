import { Notify } from '@flexisaf/flexibull2';
import { ExamRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IParams {
  examId: string;
  callback?: () => void;
}

const useExamDelete = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const deleteExam = useCallback(async ({ examId, callback }: IParams) => {
    setLoading(true);
    try {
      await apiWrapper(() => ExamRestControllerService.deleteExamUsingDelete({ examId }));
      setLoading(false);
      callback?.();
      Notify('Exam deleted successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isDeletingExam: loading,
    deleteExam,
  };
};

export default useExamDelete;
