import { ParentDto, ParentRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError } from 'utils/utils';
import usePaginationWrapper from './usePaginationWrapper';

const useParentsGet = ({ sortBy, sortDir, activeStatus }) => {
  const [parents, setParents] = useState<ParentDto[]>([]);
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

  const fetchParents = useCallback(
    async ({ offset, limit, debouncedSearchText, sortBy, sortDir, activeStatus }) => {
      startLoading();
      try {
        const data = await apiWrapper(() =>
          ParentRestControllerService.getAllParentUsingGet({
            limit,
            offset,
            search: debouncedSearchText,
            sortBy,
            sortDir,
            activeStatus,
          }),
        );
        setParents(data?.content || []);
        setPageable(data);
        stopLoading();
      } catch (error) {
        stopLoading();
        setParents([]);
        handleError(error);
      }
    },
    [setPageable, startLoading, stopLoading],
  );

  useEffect(() => {
    fetchParents({ offset, limit, debouncedSearchText, sortBy, sortDir, activeStatus });
  }, [fetchParents, offset, limit, debouncedSearchText, sortBy, sortDir, activeStatus]);

  return {
    parents,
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
    fetchParents,
  };
};

export default useParentsGet;
