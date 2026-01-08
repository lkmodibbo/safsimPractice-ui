import { InventoryItemCategoryControllerService, InventoryItemCategoryProjection } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useInventoryCategoriesUnpagedGet = () => {
  const [loading, setLoading] = useState(false);
  const [categoryData, setCategoryData] = useState<InventoryItemCategoryProjection[] | null>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = useCallback(() => setFetch((prev) => prev + 1), []);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response: InventoryItemCategoryProjection[] = await apiWrapper(() =>
        InventoryItemCategoryControllerService.getAllCategoriesUnpagedUsingGet(),
      );
      setCategoryData([...response]);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories, fetch]);

  return {
    loading,
    fetchCategories,
    categoryData,
    refetch,
  };
};

export default useInventoryCategoriesUnpagedGet;
