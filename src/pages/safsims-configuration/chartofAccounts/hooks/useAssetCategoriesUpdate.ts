import { Notify } from '@flexisaf/flexibull2';
import { AssetCategoryControllerService, UpdateAssetCategoryRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAssetCategoryUpdate = () => {
  const [loading, setLoading] = useState(false);

  const editAssetCategory = useCallback(
    async (id: string, request: UpdateAssetCategoryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          AssetCategoryControllerService.updateCategoryUsingPut({ id, request }),
        );
        callback?.();
        Notify('Asset category updated successfully.', { status: 'success' });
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
    editAssetCategory,
  };
};

export default useAssetCategoryUpdate;
