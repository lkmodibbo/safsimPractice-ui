import { ClassMemberLiteProjection, ClassMemberRestControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useStudentClassGet = () => {
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [content, setContent] = useState<ClassMemberLiteProjection[]>([]);

  const fetchStudentClasses = useCallback(
    async (payload: { sessionId: string; studentId: string }) => {
      setLoadingFetch(true);
      try {
        const response = await apiWrapper(() =>
          ClassMemberRestControllerService.getStudentClassMemberInSessionUsingGet(payload),
        );
        setContent(response);
        return { success: true, response };
      } catch (error) {
        setContent([]);
        handleError(error);
        return { success: false };
      } finally {
        setLoadingFetch(false);
      }
    },
    [],
  );

  return {
    loadingFetch,
    classList: content,
    fetchStudentClasses,
  };
};

export default useStudentClassGet;
