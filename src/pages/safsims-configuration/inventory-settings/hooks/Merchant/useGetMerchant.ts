import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { MerchantControllerService, MerchantDto, Page_MerchantDto_ } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const useGetMerchants = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [merchants, setMerchants] = useState<MerchantDto[] | null>([]);
  const [fetch, setFetch] = useState<number>(0);
  const refetch = () => setFetch((prev) => prev + 1);

  const {
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    debouncedSearchText,
    searchText,
    setSearchText,
  } = usePaginationWrapper();

  const fetchMerchants = useCallback(async () => {
    setLoading(true);
    try {
      const data: Page_MerchantDto_ | undefined = await apiWrapper(() =>
        MerchantControllerService.getAllMerchantsUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
        }),
      );
      setMerchants(data?.content || []);
      setPageable(data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [limit, offset, debouncedSearchText, setPageable]);

  useEffect(() => {
    fetchMerchants();
  }, [fetchMerchants, fetch]);

  return {
    loadingMerchants: loading,
    fetchMerchants,
    refetch,
    merchants,
    limit,
    offset,
    setOffset,
    setLimit,
    lastPage,
    firstPage,
    totalElements,
    totalPages,
    numberOfElements,
    setPageable,
    page,
    setPage,
    pageOptions,
    debouncedSearchText,
    searchText,
    setSearchText,
  };
};

export default useGetMerchants;
