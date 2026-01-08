import { ExamRestControllerService, StudentPaperResultResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  paperId?: string;
  studentId?: string;
}

const useStudentCbtResultGet = ({ paperId, studentId }: IProps) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [studentCbtResult, setStudentCbtResult] = useState<StudentPaperResultResponse | undefined>(
    undefined,
  );

  const getStudentCbtResult = useCallback(
    async ({ paperId, studentId }: { paperId: string; studentId: string }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          ExamRestControllerService.getStudentPaperResultsUsingGet({
            paperId,
            studentId,
          }),
        );
        setStudentCbtResult(data);
        stopLoading();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [startLoading, stopLoading],
  );

  useEffect(() => {
    if (paperId && studentId) {
      getStudentCbtResult({ paperId, studentId });
    }
  }, [paperId, studentId, getStudentCbtResult]);

  return {
    studentCbtResult,
    loading,
    setStudentCbtResult,
  };
};

export default useStudentCbtResultGet;
