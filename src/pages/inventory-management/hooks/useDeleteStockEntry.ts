import { Notify } from '@flexisaf/flexibull2';
import { StockTransactionControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteStockEntry = () => {
  const [loading, setLoading] = useState(false);

  const deleteStockEntry = useCallback(async (stockEntryId: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() =>
        StockTransactionControllerService.deleteStockEntryUsingDelete({ stockEntryId }),
      );
      callback?.();
      Notify('Stock entry deleted successfully.', { status: 'success' });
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
    deleteStockEntry,
  };
};

export default useDeleteStockEntry;
