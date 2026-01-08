import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { AssetCategoryDto, MerchantControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useMerchantsGet = () => {
  const [loading, setLoading] = useState(false);
  const [merchants, setMerchants] = useState<AssetCategoryDto[] | null>(null);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchMerchants = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        MerchantControllerService.getAllMerchantsUnpagedUsingGet(),
      );
      setMerchants(data || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [setPageable]);

  useEffect(() => {
    fetchMerchants();
  }, [fetchMerchants, fetch]);

  return {
    loading,
    fetchMerchants,
    merchants,
    refetch,
    limit,
    offset,
    setOffset,
    setLimit,
    totalElements,
    setPageable,
    page,
    pageOptions,
    searchText,
    debouncedSearchText,
    setSearchText,
  };
};

export default useMerchantsGet;
