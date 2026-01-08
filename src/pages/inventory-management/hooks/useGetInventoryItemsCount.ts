import { InventoryItemControllerService, InventoryItemCountResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useInventoryItemCountsGet = () => {
  const [loading, setLoading] = useState(false);
  const [itemCounts, setItemCounts] = useState<InventoryItemCountResponse | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchItemCounts = useCallback(async () => {
    setLoading(true);
    try {
      const response: InventoryItemCountResponse = await apiWrapper(() =>
        InventoryItemControllerService.getItemCountsUsingGet(),
      );
      setItemCounts(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItemCounts();
  }, [fetchItemCounts, fetch]);

  return {
    loading,
    fetchItemCounts,
    itemCounts,
    refetch,
  };
};

export default useInventoryItemCountsGet;
