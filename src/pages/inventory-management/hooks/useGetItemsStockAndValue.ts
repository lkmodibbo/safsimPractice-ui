import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import {
  InventoryItemControllerService,
  InventoryItemStockCountAndValueResponse,
  Page_InventoryItemStockCountAndValueResponse_,
} from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetInventoryStockAndValueDetails = ({
  categoryId,
  status,
}: {
  categoryId?: string;
  status?: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [stockItems, setStockItems] = useState<InventoryItemStockCountAndValueResponse[] | null>(
    [],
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

  const fetchStockItems = useCallback(async () => {
    setLoading(true);
    try {
      const data: Page_InventoryItemStockCountAndValueResponse_ | undefined = await apiWrapper(() =>
        InventoryItemControllerService.getAllItemsStockAndValueDetailsUsingGet({
          categoryId,
          limit,
          offset,
          search: debouncedSearchText,
          status,
        }),
      );
      setStockItems(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [categoryId, status, limit, offset, debouncedSearchText, setPageable]);

  useEffect(() => {
    fetchStockItems();
  }, [fetchStockItems, fetch]);

  return {
    loadingStockItems: loading,
    fetchStockItems,
    refetch,
    stockItems,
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

export default useGetInventoryStockAndValueDetails;
