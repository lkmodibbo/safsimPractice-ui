import { Notify } from '@flexisaf/flexibull2';
import { MerchantControllerService, UpdateMerchantRequest } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useUpdateMerchant = () => {
  const [loading, setLoading] = useState(false);

  const updateMerchant = useCallback(
    async (request: UpdateMerchantRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() => MerchantControllerService.updateMerchantUsingPut({ request }));
        callback?.();
        Notify('Merchant updated successfully.', { status: 'success' });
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
    updateMerchant,
  };
};

export default useUpdateMerchant;
