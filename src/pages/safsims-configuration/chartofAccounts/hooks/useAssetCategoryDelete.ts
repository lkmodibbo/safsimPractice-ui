import { Notify } from '@flexisaf/flexibull2';
import { AssetCategoryControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAssetCategoryDelete = () => {
  const [loading, setLoading] = useState(false);

  const deleteAssetCategory = useCallback(async (id: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => AssetCategoryControllerService.deleteCategoryUsingDelete({ id }));
      callback?.();
      Notify('Asset category deleted successfully.', { status: 'success' });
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
    deleteAssetCategory,
  };
};

export default useAssetCategoryDelete;
