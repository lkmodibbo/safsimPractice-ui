import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { MerchantControllerService, MerchantItemProjection } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetMerchantItems = (merchantId: string) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [items, setItems] = useState<MerchantItemProjection[] | null>([]);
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

  const fetchMerchantItems = useCallback(async () => {
    if (!merchantId) return;
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        MerchantControllerService.getMerchantItemsUsingGet({
          merchantId,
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
  }, [merchantId, limit, offset, debouncedSearchText, setPageable]);

  useEffect(() => {
    fetchMerchantItems();
  }, [fetchMerchantItems, fetch]);

  return {
    loadingItems: loading,
    fetchMerchantItems,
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

export default useGetMerchantItems;
