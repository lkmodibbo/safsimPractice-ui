import { Notify } from '@flexisaf/flexibull2';
import { QuestionDto } from 'generated';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface IOptionParam {
  id?: string;
  text?: string;
  correct?: boolean;
}

interface IParams {
  questionParam: QuestionDto;
  image?: any;
  callback?: () => void;
}

const useQuestionPut = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const updateQuestion = useCallback(async ({ questionParam, image, callback }: IParams) => {
    setLoading(true);
    try {
      const question = JSON.stringify(questionParam);
      const values = new FormData();
      values.append('question', question);
      values.append('image', image);

      await httpClient.put('/cbt/questions', values, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // const data = await apiWrapper(() =>
      //   QuestionRestControllerService.updateQuestionUsingPut({
      //     question,
      //     image,
      //   }),
      // );
      setLoading(false);
      callback?.();
      Notify('Question updated successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isUpdatingQuestion: loading,
    updateQuestion,
  };
};

export default useQuestionPut;
