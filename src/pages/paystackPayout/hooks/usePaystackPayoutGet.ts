import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { SchoolFeesPaymentsRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const usePaystackPayoutGet = ({ status, startDate, endDate }: IProps) => {
  const [loading, setLoading] = useState(false);
  const [payouts, setPayouts] = useState<any>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchPaystackPayouts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        SchoolFeesPaymentsRestControllerService.getSettlementUsingGet({
          page: offset,
          perPage: limit,
          status,
          // from: startDate,
          // to: endDate,
        }),
      );
      setPayouts(response?.data || []);
      setPageable(response?.meta);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, setPageable, status]);

  useEffect(() => {
    fetchPaystackPayouts();
  }, [fetchPaystackPayouts, fetch]);

  return {
    loading,
    fetchPaystackPayouts,
    payouts,
    refetch,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  };
};
