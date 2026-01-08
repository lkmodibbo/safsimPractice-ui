import { QuestionDto, QuestionRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  id: string;
}

const useSingleQuestionGet = ({ id }: IProps) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [question, setQuestion] = useState<QuestionDto | undefined>();
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  const fetchQuestion = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        QuestionRestControllerService.getQuestionUsingGet({ id }),
      );
      setQuestion(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      fetchQuestion(id);
    }
  }, [id, fetchQuestion, fetch]);

  return {
    question,
    loading,
    refetch,
  };
};

export default useSingleQuestionGet;
