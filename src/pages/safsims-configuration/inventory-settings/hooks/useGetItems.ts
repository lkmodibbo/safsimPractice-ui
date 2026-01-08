import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { InventoryItemControllerService, InventoryItemDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetInventoryItems = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [items, setItems] = useState<InventoryItemDto[] | null>([]);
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

  const fetchInventoryItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        InventoryItemControllerService.getAllItemsUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setItems(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, debouncedSearchText, setPageable]);

  // Fetch on mount and whenever dependencies change
  useEffect(() => {
    fetchInventoryItems();
  }, [fetchInventoryItems, fetch]);

  return {
    loadingItems: loading,
    fetchInventoryItems,
    refetch,
    items,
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

export default useGetInventoryItems;
