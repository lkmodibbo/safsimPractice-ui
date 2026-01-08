import { MerchantControllerService, MerchantProjection } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useMerchantsUnpagedGet = () => {
  const [loading, setLoading] = useState(false);
  const [merchantData, setMerchantData] = useState<MerchantProjection[] | null>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const fetchMerchants = useCallback(async () => {
    setLoading(true);
    try {
      const response: MerchantProjection[] = await apiWrapper(() =>
        MerchantControllerService.getAllMerchantsUnpagedUsingGet(),
      );
      setMerchantData(response);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMerchants();
  }, [fetchMerchants, fetch]);

  return {
    loading,
    merchantData,
    fetchMerchants,
    refetch,
  };
};

export default useMerchantsUnpagedGet;
