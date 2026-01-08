import { TermCommentDto, TermCommentRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

type IProps = {
  studentId: string;
  termId: string;
  traitGroupId?: string;
};

const useCommentGet = () => {
  const [loadingComment, setLoadingComment] = useState<boolean>(false);
  const [studentEotComment, setStudentEotComment] = useState<TermCommentDto[]>([]);

  const fetchEotComments = useCallback(async ({ studentId, termId, traitGroupId }: IProps) => {
    setLoadingComment(true);
    try {
      const response = await apiWrapper(() =>
        TermCommentRestControllerService.getStudentEotCommentsUsingGet({
          studentId,
          termId,
          traitGroupId,
        }),
      );

      setStudentEotComment(response);

      return { success: true, response };
    } catch (error) {
      handleError(error);

      return { success: false, response: [] };
    } finally {
      setLoadingComment(false);
    }
  }, []);

  return {
    loadingComment,
    studentEotComment,
    fetchEotComments,
  };
};

export default useCommentGet;
