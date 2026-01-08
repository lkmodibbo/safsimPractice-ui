import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { ParentOfflinePaymentDto, ParentOfflinePaymentRestControllerService } from 'generated';
import { useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import useLoading from 'utils/useLoading/useLoading';
import { handleError, returnUpdatedList } from 'utils/utils';

type StatusType = 'APPROVED' | 'DECLINED' | 'PENDING';

const useOfflinePaymentGet = () => {
  const { loading, startLoading, stopLoading } = useLoading();
  const [status, setStatus] = useState<StatusType | undefined>(undefined);
  const [offlinePayments, setOfflinePayments] = useState<ParentOfflinePaymentDto[]>([]);

  const updateOfflinePayments = (data: ParentOfflinePaymentDto) => {
    const newList = returnUpdatedList(data, offlinePayments, 'id');
    setOfflinePayments([...newList]);
  };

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
    setSearchText,
    debouncedSearchText,
  } = usePaginationWrapper();

  const getOfflinePayments = async ({ offset, limit }) => {
    startLoading();
    try {
      const data = await apiWrapper(() =>
        ParentOfflinePaymentRestControllerService.getParentOfflinePaymentRequestsUsingGet({
          limit,
          offset,
          search: debouncedSearchText,
          status,
        }),
      );
      setPageable(data);
      setOfflinePayments(data.content || []);
      stopLoading();
    } catch (error) {
      handleError(error);
      stopLoading();
    }
  };

  useEffect(() => {
    getOfflinePayments({ offset, limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offset, limit, debouncedSearchText, status]);

  return {
    loading,
    setOffset,
    setLimit,
    totalElements,
    limit,
    page,
    pageOptions,
    searchText,
    setSearchText,
    offlinePayments,
    setStatus: (val) => {
      setOffset(0);
      setLimit(10);
      setStatus(val);
    },
    updateOfflinePayments,
  };
};

export default useOfflinePaymentGet;
