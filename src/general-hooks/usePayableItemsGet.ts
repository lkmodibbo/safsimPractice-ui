import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { PayableItemDto, PayableItemRestControllerService } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

const usePayableItemsGet = () => {
  const [payableItems, setPayableItems] = useState<PayableItemDto[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const { debouncedSearchText } = usePaginationWrapper();

  const fetchPayableItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        PayableItemRestControllerService.getPayableItemsUsingGet({
          search: debouncedSearchText,
        }),
      );
      setPayableItems(data || []);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      handleError(error);
    }
  }, [debouncedSearchText]);

  useEffect(() => {
    fetchPayableItems();
  }, [fetchPayableItems, debouncedSearchText]);

  return {
    payableItems,
    itemsLoading: loading,
  };
};

export default usePayableItemsGet;
