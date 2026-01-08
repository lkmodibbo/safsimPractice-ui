import { Notify } from '@flexisaf/flexibull2';
import { CreateMerchantRequest, MerchantControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useCreateMerchant = () => {
  const [loading, setLoading] = useState(false);

  const createMerchant = useCallback(
    async (request: CreateMerchantRequest, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() => MerchantControllerService.createMerchantUsingPost({ request }));
        callback?.();
        Notify('Merchant created successfully.', { status: 'success' });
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
    createMerchant,
  };
};

export default useCreateMerchant;
