import { Notify } from '@flexisaf/flexibull2';
import { InventoryItemCategoryControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteInventoryItemCategory = () => {
  const [loading, setLoading] = useState(false);

  const deleteInventoryItemCategory = useCallback(
    async (categoryId: string, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          InventoryItemCategoryControllerService.deleteCategoryUsingDelete1({ categoryId }),
        );
        callback?.();
        Notify('Inventory item category deleted successfully.', { status: 'success' });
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
    deleteInventoryItemCategory,
  };
};

export default useDeleteInventoryItemCategory;
