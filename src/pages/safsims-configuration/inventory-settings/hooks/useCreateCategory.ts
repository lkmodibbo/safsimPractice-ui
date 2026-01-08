import { Notify } from '@flexisaf/flexibull2';
import {
  CreateInventoryItemCategoryRequest,
  InventoryItemCategoryControllerService,
} from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateInventoryItemCategory = () => {
  const [loading, setLoading] = useState(false);

  const createInventoryItemCategory = useCallback(
    async (request: CreateInventoryItemCategoryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          InventoryItemCategoryControllerService.createCategoryUsingPost({ request }),
        );
        callback?.();
        Notify('Inventory item category created successfully.', { status: 'success' });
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
    createInventoryItemCategory,
  };
};

export default useCreateInventoryItemCategory;
