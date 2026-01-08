import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { ClassMemberLiteDto, ClassMemberRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useAllCollaboratorStudentsGet = ({
  termId,
  classLevelId,
}: {
  termId?: string;
  classLevelId?: string;
}) => {
  const [students, setStudents] = useState<ClassMemberLiteDto[]>([]);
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
        ClassMemberRestControllerService.getLiteClassMemberByTermUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
          termId,
          classLevelId,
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

  useEffect(() => {
    setOffset(0);
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classLevelId]);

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

export default useAllCollaboratorStudentsGet;
