import { Notify } from '@flexisaf/flexibull2';
import { MerchantControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteMerchant = () => {
  const [loading, setLoading] = useState(false);

  const deleteMerchant = useCallback(async (merchantId: string, callback?: () => void) => {
    setLoading(true);
    try {
      await apiWrapper(() => MerchantControllerService.deleteMerchantUsingDelete({ merchantId }));
      callback?.();
      Notify('Merchant deleted successfully.', { status: 'success' });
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
    deleteMerchant,
  };
};

export default useDeleteMerchant;
