import { ExamDto, ExamRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  examId: string;
}

const useSingleExamGet = ({ examId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [exam, setExam] = useState<ExamDto | undefined>();
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  const fetchExam = useCallback(async (examId: string) => {
    setLoading(true);
    try {
      const data = await apiWrapper(() => ExamRestControllerService.getExamUsingGet({ examId }));
      setExam(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (examId) {
      fetchExam(examId);
    }
  }, [examId, fetchExam, fetch]);

  return {
    exam,
    loading,
    refetch,
  };
};

export default useSingleExamGet;
