import { Notify } from '@flexisaf/flexibull2';
import { QuestionRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IParams {
  id: string;
  callback?: () => void;
}

const useQuestionDelete = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const deleteQuestion = useCallback(async ({ id, callback }: IParams) => {
    setLoading(true);
    try {
      await apiWrapper(() => QuestionRestControllerService.deleteQuestionUsingDelete({ id }));
      setLoading(false);
      callback?.();
      Notify('Question deleted successfully.', { status: 'success' });
      return { success: true };
    } catch (error) {
      setLoading(false);
      handleError(error);
      return { success: false };
    }
  }, []);

  return {
    isDeletingQuestion: loading,
    deleteQuestion,
  };
};

export default useQuestionDelete;
