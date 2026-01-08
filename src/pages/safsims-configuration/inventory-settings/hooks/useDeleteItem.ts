import { Notify } from '@flexisaf/flexibull2';
import { InventoryItemControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteInventoryItem = () => {
  const [loading, setLoading] = useState(false);

  const deleteInventoryItem = useCallback(async (itemId: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => InventoryItemControllerService.deleteItemUsingDelete({ itemId }));
      callback?.();
      Notify('Inventory item deleted successfully.', { status: 'success' });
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
    deleteInventoryItem,
  };
};

export default useDeleteInventoryItem;
