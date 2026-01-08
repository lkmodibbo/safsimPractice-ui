import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { InventoryItemCategoryControllerService, InventoryItemCategoryDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetInventoryItemCategories = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [categories, setCategories] = useState<InventoryItemCategoryDto[] | null>([]);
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

  const fetchInventoryItemCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        InventoryItemCategoryControllerService.getAllCategoriesUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setCategories(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, debouncedSearchText, setPageable]);

  // Fetch on mount and whenever dependencies change
  useEffect(() => {
    fetchInventoryItemCategories();
  }, [fetchInventoryItemCategories, fetch]);

  return {
    loadingCategories: loading,
    fetchInventoryItemCategories,
    refetch,
    categories,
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

export default useGetInventoryItemCategories;
