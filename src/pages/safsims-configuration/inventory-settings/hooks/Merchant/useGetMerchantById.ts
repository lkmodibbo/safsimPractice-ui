import { MerchantControllerService, MerchantDto } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useMerchantGet = (merchantId?: string) => {
  const [loading, setLoading] = useState(false);
  const [merchantData, setMerchantData] = useState<MerchantDto | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchMerchant = useCallback(async () => {
    if (!merchantId) return;

    setLoading(true);
    try {
      const response: MerchantDto = await apiWrapper(() =>
        MerchantControllerService.getMerchantUsingGet({ merchantId }),
      );
      setMerchantData(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [merchantId]);

  useEffect(() => {
    if (!merchantId) return;
    fetchMerchant();
  }, [fetchMerchant, fetch, merchantId]);

  return {
    loading,
    merchantData,
    fetchMerchant,
    refetch,
  };
};

export default useMerchantGet;
