import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { InventoryItemControllerService, InventoryItemStockUpHistoryResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface UseGetItemStockUpHistoryProps {
  itemId: string;
  startDate?: string;
  endDate?: string;
  merchantId?: string;
}

const useGetItemStockUpHistory = ({
  itemId,
  startDate,
  endDate,
  merchantId,
}: UseGetItemStockUpHistoryProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [stockUpData, setStockUpData] = useState<InventoryItemStockUpHistoryResponse[] | null>([]);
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

  const fetchStockUpData = useCallback(async () => {
    if (!itemId) return;

    setLoading(true);
    try {
      const response = await apiWrapper(() =>
        InventoryItemControllerService.getItemStockUpHistoryUsingGet({
          itemId,
          startDate,
          endDate,
          merchantId,
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );

      setStockUpData(response?.content || []);
      setPageable(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [itemId, startDate, endDate, merchantId, limit, offset, debouncedSearchText, setPageable]);

  useEffect(() => {
    fetchStockUpData();
  }, [fetchStockUpData, fetch]);

  return {
    loading,
    stockUpData,
    refetch,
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

export default useGetItemStockUpHistory;
