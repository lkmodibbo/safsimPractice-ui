import { Notify } from '@flexisaf/flexibull2';
import {
  InventoryItemCategoryControllerService,
  UpdateInventoryItemCategoryRequest,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateInventoryItemCategory = () => {
  const [loading, setLoading] = useState(false);

  const updateInventoryItemCategory = useCallback(
    async (request: UpdateInventoryItemCategoryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          InventoryItemCategoryControllerService.updateCategoryUsingPut1({ request }),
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
    updateInventoryItemCategory,
  };
};

export default useUpdateInventoryItemCategory;
