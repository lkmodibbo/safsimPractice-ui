import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { PayrollGroupControllerService, PayrollGroupResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetPayrollGroup = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [items, setItems] = useState<PayrollGroupResponse[]>([]);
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

  const fetchPayrollGroupItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        PayrollGroupControllerService.getAllPayrollGroupsUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setItems(data?.content || []);
      setPageable(data);
    } catch (error) {
      setItems([]);
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [setPageable, limit, offset, debouncedSearchText]);

  // Fetch on mount and whenever dependencies change
  useEffect(() => {
    fetchPayrollGroupItems();
  }, [fetchPayrollGroupItems, fetch]);

  return {
    loadingFetch: loading,
    fetchPayrollGroupItems,
    refetch,
    payrollGroups: items,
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
  };
};

export default useGetPayrollGroup;
