import { ClassMemberRestControllerService, StudentLiteDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  sessionId: string;
  classLevelId: string;
  armId: string;
}

const useClassMemberSessionGet = ({ armId, classLevelId, sessionId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [classMembers, setClassMembers] = useState<StudentLiteDto[]>([]);
  const [search, setSearch] = useState<string>('');
  const [debouncedSearchText] = useDebounce(search, 300);
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  const fetchClassMembers = useCallback(
    async (payload: {
      sessionId: string;
      armId: string;
      classLevelId: string;
      search?: string;
    }) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          ClassMemberRestControllerService.getClassMemberBySessionUsingGet(payload),
        );
        setClassMembers(data);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [],
  );

  useEffect(() => {
    if (armId && classLevelId && sessionId) {
      fetchClassMembers({
        sessionId,
        armId,
        classLevelId,
        search: debouncedSearchText,
      });
    }
  }, [sessionId, armId, classLevelId, debouncedSearchText, fetch, fetchClassMembers]);

  return {
    setSearch,
    search,
    classMembers,
    loading,
    refetch,
  };
};

export default useClassMemberSessionGet;
