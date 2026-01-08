import { Notify } from '@flexisaf/flexibull2';
import { StockTransactionControllerService, StockUpItemRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useStockUpItem = () => {
  const [loading, setLoading] = useState(false);

  const stockUpItem = useCallback(async (request: StockUpItemRequest, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => StockTransactionControllerService.stockUpItemUsingPost({ request }));
      callback?.();
      Notify('Item stocked up successfully.', { status: 'success' });
      return { success: true };
    } catch (error) {
      handleError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    stockUpItem,
  };
};

export default useStockUpItem;
