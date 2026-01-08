import { Notify } from '@flexisaf/flexibull2';
import { InventoryItemControllerService, UpdateInventoryItemRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateInventoryItem = () => {
  const [loading, setLoading] = useState(false);

  const updateInventoryItem = useCallback(
    async (request: UpdateInventoryItemRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() => InventoryItemControllerService.updateItemUsingPut({ request }));
        callback?.();
        Notify('Inventory item updated successfully.', { status: 'success' });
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
    updateInventoryItem,
  };
};

export default useUpdateInventoryItem;
