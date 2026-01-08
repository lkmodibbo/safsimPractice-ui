import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  Page_StaffPayrollRecordDto_,
  PayrollRunControllerService,
  StaffPayrollRecordDto,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

/**
 * Hook: useGetStaffPayrollHistory
 * Fetches paginated payroll history records for a specific staff member.
 */
const useGetStaffPayrollHistory = (staffId: string) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [history, setHistory] = useState<StaffPayrollRecordDto[] | null>([]);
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

  const fetchStaffPayrollHistory = useCallback(async () => {
    if (!staffId) return;

    setLoading(true);
    try {
      const data: Page_StaffPayrollRecordDto_ = await apiWrapper(() =>
        PayrollRunControllerService.getStaffPayrollHistoryUsingGet({
          staffId,
          unpaged: true,
        }),
      );

      setHistory(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [staffId, setPageable]);

  useEffect(() => {
    fetchStaffPayrollHistory();
  }, [fetchStaffPayrollHistory, fetch]);

  return {
    loadingHistory: loading,
    fetchStaffPayrollHistory,
    refetch,
    history,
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

export default useGetStaffPayrollHistory;
