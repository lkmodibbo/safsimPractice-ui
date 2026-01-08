import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  GroupedSubjectMadrasaExamSummaryProjection,
  MadrasaExamRestControllerService,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';

const useGetPaginatedExamSubjects = (withoutPagination?: boolean) => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [list, setList] = useState<GroupedSubjectMadrasaExamSummaryProjection[]>([]);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    searchText,
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const getAllSubjects = useCallback(
    async ({ limit, offset, debouncedSearchText }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          MadrasaExamRestControllerService.filterSubjectExamSummariesUsingGet({
            limit,
            offset,
            search: debouncedSearchText,
          }),
        );

        setPageable(data);
        setList(data?.content || []);
        stopLoading();
      } catch (error) {
        stopLoading();
        handleError(error);
      }
    },
    [setPageable, startLoading, stopLoading],
  );

  useEffect(() => {
    getAllSubjects({ limit, offset, debouncedSearchText });
  }, [debouncedSearchText, getAllSubjects, limit, offset]);

  return {
    loading,
    getAllSubjects,
    subjects: list,
    setSearchText,
    searchText,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    setPage,
    pageOptions,
  };
};

export default useGetPaginatedExamSubjects;
