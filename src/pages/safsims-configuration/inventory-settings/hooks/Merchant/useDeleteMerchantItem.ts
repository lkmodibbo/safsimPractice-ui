import { Notify } from '@flexisaf/flexibull2';
import { MerchantControllerService } from 'generated';
import { useCallback, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useDeleteMerchantItem = () => {
  const [loading, setLoading] = useState(false);

  const deleteMerchantItem = useCallback(
    async (itemId: string, merchantId: string, callback?: () => void) => {
      setLoading(true);
      try {
        await apiWrapper(() =>
          MerchantControllerService.deleteMerchantItemUsingDelete({ itemId, merchantId }),
        );
        callback?.();
        Notify('Merchant item deleted successfully.', { status: 'success' });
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
    deleteMerchantItem,
  };
};

export default useDeleteMerchantItem;
