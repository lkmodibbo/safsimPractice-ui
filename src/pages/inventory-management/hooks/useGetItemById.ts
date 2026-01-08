import { InventoryItemControllerService, InventoryItemDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetInventoryById = (itemId?: string) => {
  const [loading, setLoading] = useState(false);
  const [itemData, setItemData] = useState<InventoryItemDto | null>(null);
  const [fetch, setFetch] = useState<number>(0);

  const refetch = () => setFetch((prev) => prev + 1);

  const fetchItem = useCallback(async () => {
    if (!itemId) return;

    setLoading(true);
    try {
      const response: InventoryItemDto = await apiWrapper(() =>
        InventoryItemControllerService.getItemByIdUsingGet({ itemId }),
      );
      setItemData(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    if (!itemId) return;
    fetchItem();
  }, [fetchItem, fetch, itemId]);

  return {
    loading,
    itemData,
    fetchItem,
    refetch,
  };
};

export default useGetInventoryById;
