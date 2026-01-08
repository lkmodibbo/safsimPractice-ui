import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { ExamDto, ExamRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  classLevelId: string;
}

const useExamsGet = ({ classLevelId }: IProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [exams, setExams] = useState<ExamDto[]>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);
  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExamRestControllerService.getExamsUsingGet({
          offset,
          limit,
          classLevelId,
          search: debouncedSearchText,
        }),
      );
      setLoading(false);
      setExams(data.content || []);
      setPageable(data);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, classLevelId, debouncedSearchText]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams, classLevelId, fetch]);

  return {
    loadingExams: loading,
    exams,
    setOffset,
    setLimit,
    limit,
    totalElements,
    totalPages,
    numberOfElements,
    lastPage,
    firstPage,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    refetch,
    setExams,
  };
};

export default useExamsGet;
