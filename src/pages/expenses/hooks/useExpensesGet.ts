import usePaginationWrapper from 'general-hooks/usePaginationWrapper';
import { ExpenseRecordControllerService, ExpenseRecordResponse } from 'generated';
import { useCallback, useEffect, useState } from 'react';
import { apiWrapper } from 'utils/http-client';
import { handleError } from 'utils/utils';

interface IProps {
  endDate?: string;
  expenseItemId?: string;
  keyword?: string;
  maxAmount?: number;
  merchantId?: string;
  minAmount?: number;
  offset?: number;
  paged?: boolean;
  pageNumber?: number;
  pageSize?: number;
  sortSorted?: boolean;
  sortUnsorted?: boolean;
  startDate?: string;
  subheadId?: string;
  unpaged?: boolean;
  withReceipt?: boolean;
}

const useExpensesGet = ({
  endDate,
  expenseItemId,
  maxAmount,
  merchantId,
  minAmount,
  startDate,
  subheadId,
  withReceipt,
}: IProps) => {
  const [loading, setLoading] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseRecordResponse[] | null>(null);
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

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiWrapper(() =>
        ExpenseRecordControllerService.getAllExpensesUsingGet({
          endDate,
          expenseItemId,
          keyword: debouncedSearchText,
          maxAmount,
          merchantId,
          minAmount,
          offset,
          limit,
          startDate,
          subheadId,
          withReceipt,
        }),
      );
      setExpenses(data?.content || []);
      setPageable(data);
      setLoading(false);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  }, [
    endDate,
    expenseItemId,
    maxAmount,
    merchantId,
    minAmount,
    offset,
    startDate,
    subheadId,
    withReceipt,
    debouncedSearchText,
    setPageable,
    limit,
  ]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses, fetch]);

  return {
    loading,
    fetchExpenses,
    expenses,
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

export default useExpensesGet;
