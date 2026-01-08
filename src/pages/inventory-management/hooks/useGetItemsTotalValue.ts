import { InventoryItemControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetItemsTotalValue = () => {
  const [loading, setLoading] = useState(false);
  const [totalValue, setTotalValue] = useState<number | null>(null);

  const getItemsTotalValue = useCallback(async (callback?: () => void) => {
    setLoading(true);
    try {
      const result = await apiWrapper(() =>
        InventoryItemControllerService.getItemsTotalValueUsingGet(),
      );
      setTotalValue(result);
      callback?.();
      return result;
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getItemsTotalValue();
  }, [getItemsTotalValue]);

  return {
    loading,
    totalValue,
    getItemsTotalValue,
  };
};

export default useGetItemsTotalValue;
