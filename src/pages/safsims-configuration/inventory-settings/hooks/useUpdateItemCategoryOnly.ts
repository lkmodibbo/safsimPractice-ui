import { Notify } from '@flexisaf/flexibull2';
import { InventoryItemControllerService, UpdateInventoryItemCategoryOnlyRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateInventoryItemCategoryOnly = () => {
  const [loading, setLoading] = useState(false);

  const updateInventoryItemCategoryOnly = useCallback(
    async (request: UpdateInventoryItemCategoryOnlyRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          InventoryItemControllerService.updateItemCategoryUsingPut({ request }),
        );
        callback?.();
        Notify('Inventory item category updated successfully.', { status: 'success' });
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
    updateInventoryItemCategoryOnly,
  };
};

export default useUpdateInventoryItemCategoryOnly;
