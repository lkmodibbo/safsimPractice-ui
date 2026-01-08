import { StudentDto, StudentRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import usePaginationWrapper from './usePaginationWrapper';

const useAllStudentsGet = () => {
  const [students, setStudents] = useState<StudentDto[]>([]);
  const { loading, startLoading, stopLoading } = useLoading();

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

  const fetchStudents = async () => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        StudentRestControllerService.getAllStudentsUsingGet1({
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setStudents(data?.content || []);
      setPageable(data);
      stopLoading();
    } catch (error) {
      stopLoading();
      handleError(error);
    }
  };

  useEffect(() => {
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, limit, debouncedSearchText]);

  return {
    students,
    loadingStudents: loading,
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
  };
};

export default useAllStudentsGet;
