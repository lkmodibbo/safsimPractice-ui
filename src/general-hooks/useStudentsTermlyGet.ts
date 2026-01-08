import { StudentDto, StudentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import usePaginationWrapper from './usePaginationWrapper';

const useStudentsTermlyGet = ({
  termId,
  status,
  sectionId,
  classLevelId,
  unassigned,
  sortBy,
  sortDir,
}) => {
  const [students, setStudents] = useState<StudentDto[]>([]);
  const { loading, startLoading, stopLoading } = useLoading();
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
    debouncedSearchText,
    searchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchTermlyStudents = useCallback(async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentRestControllerService.getAllStudentsByTermUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
          termId,
          status,
          sectionId,
          classLevelId,
          sortBy,
          sortDir,
          unassigned,
        }),
      );
      setStudents(data?.content || []);
      setPageable(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  }, [
    offset,
    limit,
    debouncedSearchText,
    setPageable,
    startLoading,
    stopLoading,
    status,
    sectionId,
    classLevelId,
    termId,
    unassigned,
    sortBy,
    sortDir,
  ]);

  useEffect(() => {
    if (termId) {
      fetchTermlyStudents();
    }
  }, [fetchTermlyStudents, termId, fetch]);

  return {
    students,
    loading,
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
    setSearchText,
    searchText,
    fetchTermlyStudents,
    refetch,
  };
};

export default useStudentsTermlyGet;
