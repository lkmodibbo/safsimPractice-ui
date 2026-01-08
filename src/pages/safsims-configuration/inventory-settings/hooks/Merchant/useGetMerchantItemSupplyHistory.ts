import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { MerchantControllerService, MerchantItemSupplyHistoryResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetMerchantItemSupplyHistory = ({
  itemId,
  merchantId,
  startDate,
  endDate,
}: {
  itemId: string;
  merchantId: string;
  startDate?: string;
  endDate?: string;
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [supplyHistory, setSupplyHistory] = useState<MerchantItemSupplyHistoryResponse | null>(
    null,
  );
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

  const fetchSupplyHistory = useCallback(async () => {
    if (!itemId || !merchantId) return;
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        MerchantControllerService.getMerchantItemSupplyHistoryUsingGet({
          itemId,
          merchantId,
          limit,
          offset,
          search: debouncedSearchText,
          startDate,
          endDate,
        }),
      );
      setSupplyHistory(data || null);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [itemId, merchantId, limit, offset, debouncedSearchText, startDate, endDate, setPageable]);

  useEffect(() => {
    fetchSupplyHistory();
  }, [fetchSupplyHistory, fetch]);

  return {
    loadingSupplyHistory: loading,
    fetchSupplyHistory,
    refetch,
    supplyHistory,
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

export default useGetMerchantItemSupplyHistory;
