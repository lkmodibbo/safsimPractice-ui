import { Notify } from '@flexisaf/flexibull2';
import { EditStockUpEntryRequest, StockTransactionControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateStockEntry = () => {
  const [loading, setLoading] = useState(false);

  const updateStockEntry = useCallback(
    async (request: EditStockUpEntryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          StockTransactionControllerService.updateStockEntryUsingPut({ request }),
        );
        callback?.();
        Notify('Stock entry updated successfully.', { status: 'success' });
        return { success: true };
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    loading,
    updateStockEntry,
  };
};

export default useUpdateStockEntry;
