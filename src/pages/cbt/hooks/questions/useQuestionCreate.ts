import { Notify } from '@flexisaf/flexibull2';
import { useCallback, useState } from 'react';
import httpClient from 'utils/http-client';
import { handleError } from 'utils/utils';

export interface IOptionParam {
  id?: string;
  text?: string;
  correct?: boolean;
}

export interface IQuestionParam {
  subject_id: string;
  topic_id?: string | null;
  class_level_id: string;
  question_type: 'MULTIPLE_CHOICE';
  text: string;
  options: IOptionParam[];
}

interface IParams {
  questionParam: IQuestionParam;
  image?: any;
  callback?: () => void;
}

const useQuestionCreate = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const createQuestion = useCallback(async ({ questionParam, image, callback }: IParams) => {
    setLoading(true);
    try {
      const question = JSON.stringify(questionParam);
      const values = new FormData();
      values.append('question', question);
      values.append('image', image);

      await httpClient.post('/cbt/questions', values, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // const data = await apiWrapper(() =>
      //   QuestionRestControllerService.createQuestionUsingPost({
      //     question,
      //     image,
      //   }),
      // );
      setLoading(false);
      callback?.();
      Notify('Question created successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isCreatingQuestion: loading,
    createQuestion,
  };
};

export default useQuestionCreate;
