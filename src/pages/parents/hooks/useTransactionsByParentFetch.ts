import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { SchoolFeesPaymentsRestControllerService, SchoolFeesTransactionDto } from 'generated';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  parentId?: string;
  min?: Date;
  max?: Date;
  status?: 'PENDING' | 'SUCCESSFUL' | 'FAILED';
}

interface IFetchProps {
  parentId: string;
  maxDate?: string;
  minDate?: string;
  status?: 'PENDING' | 'SUCCESSFUL' | 'FAILED';
  forceOffset?: number;
}

const useTransactionsByParentFetch = ({ parentId, min, max, status }: IProps) => {
  const maxDate = max ? moment(max).format('YYYY/MM/DD') : undefined;
  const minDate = min ? moment(min).format('YYYY/MM/DD') : undefined;

  const [loading, setLoading] = useState<boolean>(false);
  const [transactions, setTransactions] = useState<SchoolFeesTransactionDto[]>([]);
  const [fetch, setFetch] = useState(0);

  const { limit, setOffset, setLimit, totalElements, page, pageOptions, offset, setPageable } =
    usePaginationWrapper();

  const refetchTransactions = useCallback(() => setFetch((prev) => prev + 1), [setFetch]);

  const fetchTransactions = useCallback(
    async ({ parentId, maxDate, minDate, status, forceOffset }: IFetchProps) => {
      setLoading(true);
      try {
        const data = await apiWrapper(() =>
          SchoolFeesPaymentsRestControllerService.getParentPaymentHistoryUsingGet({
            parentId,
            minDate,
            maxDate,
            offset: forceOffset || forceOffset === 0 ? forceOffset : offset,
            limit,
            paymentStatus: status,
          }),
        );
        setTransactions(data.content || []);
        setPageable(data);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        handleError(error);
      }
    },
    [limit, offset, setPageable],
  );

  useEffect(() => {
    if (parentId) {
      fetchTransactions({ parentId, maxDate, minDate, status, forceOffset: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, maxDate, minDate]);

  useEffect(() => {
    if (parentId) {
      fetchTransactions({ parentId, maxDate, minDate, status });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentId, fetch, offset, limit]);

  return {
    loading,
    transactions,
    refetchTransactions,
    limit,
    setOffset,
    setLimit,
    totalElements,
    page,
    pageOptions,
  };
};

export default useTransactionsByParentFetch;
