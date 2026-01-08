import { Notify } from '@flexisaf/flexibull2';
import { AssetCategoryControllerService, CreateAssetCategoryRequest } from 'generated';
import { useCallback, useState } from 'react';
import { school_id } from 'utils/constants';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useAssetCategoryCreate = () => {
  const [loading, setLoading] = useState(false);

  const createAssetCategory = useCallback(
    async (request: CreateAssetCategoryRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          AssetCategoryControllerService.createUsingPost1({ request, xTenantId: school_id }),
        );
        callback?.();
        Notify('Asset category created successfully.', { status: 'success' });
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
    createAssetCategory,
  };
};

export default useAssetCategoryCreate;
