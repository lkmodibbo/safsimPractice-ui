import { Notify } from '@flexisaf/flexibull2';
import { ExamDto, ExamRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface data {
  class_level_id: string;
  end_date: string;
  name: string;
  option_shuffle: boolean;
  question_shuffle: boolean;
  start_date: string;
}

const useExamCreate = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [examId, setExamId] = useState<string>('');
  const [newExam, setNewExam] = useState<ExamDto | undefined>();

  const createExam = useCallback(async (createExamRequest: data) => {
    setLoading(true);
    try {
      const exam = await apiWrapper(() =>
        ExamRestControllerService.createExamUsingPost({ createExamRequest }),
      );
      setExamId(exam.id);
      setNewExam(exam);
      setLoading(false);
      Notify('Exam created successfully.', { status: 'success' });
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, []);

  return {
    isCreatingExam: loading,
    createExam,
    examId,
    newExam,
  };
};

export default useExamCreate;
