import { Notify } from '@flexisaf/flexibull2';
import { CreateInventoryItemRequest, InventoryItemControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateInventoryItem = () => {
  const [loading, setLoading] = useState(false);

  const createInventoryItem = useCallback(
    async (request: CreateInventoryItemRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() => InventoryItemControllerService.createItemUsingPost({ request }));
        callback?.();
        Notify('Inventory item created successfully.', { status: 'success' });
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
    createInventoryItem,
  };
};

export default useCreateInventoryItem;
