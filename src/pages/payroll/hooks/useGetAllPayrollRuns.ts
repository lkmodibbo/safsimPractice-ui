import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { PayrollRunControllerService, PayrollRunDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetPayrollRuns = (initialPeriod?: string) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [runs, setRuns] = useState<PayrollRunDto[] | null>([]);
  const [fetch, setFetch] = useState<number>(0);
  const [period, setPeriod] = useState<string | null>(initialPeriod ?? null);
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

  const fetchPayrollRuns = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        PayrollRunControllerService.getAllPayrollRunsUsingGet({
          offset,
          pageSize: limit,
          pageNumber: page,
          search: debouncedSearchText,
          paged: true,
          period: period ?? undefined,
        }),
      );
      setRuns(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [offset, limit, page, debouncedSearchText, setPageable, period]);

  useEffect(() => {
    fetchPayrollRuns();
  }, [fetchPayrollRuns, fetch, period]);

  return {
    loadingRuns: loading,
    fetchPayrollRuns,
    refetch,
    runs,
    period,
    setPeriod,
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

export default useGetPayrollRuns;
