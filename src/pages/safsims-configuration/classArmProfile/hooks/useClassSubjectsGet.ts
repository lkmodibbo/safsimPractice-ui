import { SubjectDto, SubjectRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

interface IProps {
  termId?: string;
  classLevelId?: string;
  armId: string;
}

const useClassSubjectsGet = ({ termId, classLevelId, armId }: IProps) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [subjects, setSubjects] = useState<SubjectDto[]>([]);
  const [fetch, setFetch] = useState(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchSubjects = useCallback(
    async ({ termId, classLevelId, armId }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          SubjectRestControllerService.getClassSubjectsUsingGet({
            termId,
            classLevelId,
            armId,
          }),
        );
        setSubjects(data);
        stopLoading();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [startLoading, stopLoading],
  );

  useEffect(() => {
    if (classLevelId && termId && armId) {
      fetchSubjects({ termId, classLevelId, armId });
    }
  }, [termId, classLevelId, armId, fetch, fetchSubjects]);

  return {
    loading,
    subjects,
    fetchSubjects,
    refetchSubjects: refetch,
  };
};

export default useClassSubjectsGet;
