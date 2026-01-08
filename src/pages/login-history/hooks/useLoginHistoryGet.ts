import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { LoginHistoryDto, LoginHistoryRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useLoginHistoryGet = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [loginHistory, setLoginHistory] = useState<LoginHistoryDto[]>([]);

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

  const fetchLoginHistory = useCallback(async () => {
    setLoading(true);
    try {
      const Params = {
        offset,
        limit,
        maxDate: '',
        minDate: '',
        search: debouncedSearchText,
      };
      const data = await apiWrapper(() =>
        LoginHistoryRestControllerService.filterLoginHistoryUsingGet(Params),
      );
      setLoginHistory(data.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [offset, limit, setPageable, debouncedSearchText]);

  useEffect(() => {
    fetchLoginHistory();
  }, [fetchLoginHistory]);

  return {
    loading,
    loginHistory,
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
  };
};

export default useLoginHistoryGet;
