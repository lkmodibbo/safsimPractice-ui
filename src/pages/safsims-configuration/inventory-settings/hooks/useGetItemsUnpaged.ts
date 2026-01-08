import { InventoryItemControllerService, InventoryItemProjection } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useInventoryItemsUnpagedGet = () => {
  const [loading, setLoading] = useState(false);
  const [itemData, setItemData] = useState<InventoryItemProjection[] | null>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = useCallback(() => {
    setFetch((prev) => prev + 1);
  }, []);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const response: InventoryItemProjection[] = await apiWrapper(() =>
        InventoryItemControllerService.getAllItemsUnpagedUsingGet(),
      );
      setItemData([...response]);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems, fetch]);

  return {
    loading,
    fetchItems,
    itemData,
    refetch,
  };
};

export default useInventoryItemsUnpagedGet;
